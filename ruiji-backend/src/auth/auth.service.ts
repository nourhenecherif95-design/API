import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  // ================================
  // GENERATE ACCESS + REFRESH TOKENS
  // ================================
  private async generateTokens(user: UserDocument) {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '24h', // Extended for development - change to '15m' in production
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  // ================================
  // SIGN IN
  // ================================
  async signIn(body: SignInDto) {
    const user = await this.userModel.findOne({ email: body.email }).exec();
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const isPasswordValid = await bcrypt.compare(body.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.generateTokens(user);

    // Hash refresh token before saving
    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);

    await this.userModel.findByIdAndUpdate(user._id, {
      refreshToken: hashedRefreshToken,
    });

    const { password: _pwd, refreshToken: _rt, resetPasswordToken: _rpt, resetPasswordExpires: _rpe, ...safe } = user.toObject();
    return {
      message: 'Sign in successful',
      ...tokens,
      user: safe,
    };
  }

  // ================================
  // SIGN UP
  // ================================
  async signUp(body: SignUpDto) {
    const existingUser = await this.userModel.findOne({ email: body.email }).exec();
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    // Check if this is the first user (no users exist yet)
    const userCount = await this.userModel.countDocuments().exec();
    const isFirstUser = userCount === 0;

    const newUser = new this.userModel({
      name: body.name,
      email: body.email,
      password: hashedPassword,
      role: isFirstUser ? 'ADMIN' : 'MANAGER',
    });

    await newUser.save();

    const { password: _pwd, refreshToken: _rt, resetPasswordToken: _rpt, resetPasswordExpires: _rpe, ...safe } = newUser.toObject();
    return {
      message: isFirstUser ? 'Admin registered successfully' : 'User registered successfully',
      user: safe,
    };
  }

  // ================================
  // REFRESH TOKEN
  // ================================
  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const user = await this.userModel.findById(payload.sub).exec();
      if (!user || !user.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Verify the refresh token matches
      const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(user);

      // Hash and save new refresh token
      const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);
      await this.userModel.findByIdAndUpdate(user._id, {
        refreshToken: hashedRefreshToken,
      });

      return {
        message: 'Token refreshed successfully',
        ...tokens,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  // ================================
  // LOGOUT
  // ================================
  async logout(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      await this.userModel.findByIdAndUpdate(payload.sub, {
        refreshToken: null,
      });

      return { message: 'Logged out successfully' };
    } catch (error) {
      // Even if token is invalid, return success for logout
      return { message: 'Logged out successfully' };
    }
  }

  // ================================
  // FORGOT PASSWORD
  // ================================
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userModel.findOne({ email: dto.email }).exec();
    if (!user) {
      // Return success even if user not found for security
      return { message: 'If email exists, reset instructions have been sent' };
    }

    // Generate reset token
    const resetToken = this.jwtService.sign(
      { sub: user._id, email: user.email },
      {
        secret: this.configService.get<string>('JWT_RESET_SECRET') || this.configService.get<string>('JWT_SECRET'),
        expiresIn: '1h',
      },
    );

    // Save reset token hash and expiry
    const hashedResetToken = await bcrypt.hash(resetToken, 10);
    await this.userModel.findByIdAndUpdate(user._id, {
      resetPasswordToken: hashedResetToken,
      resetPasswordExpires: new Date(Date.now() + 3600000), // 1 hour
    });

    // In production, send email here
    // For now, return the token for testing
    return {
      message: 'If email exists, reset instructions have been sent',
      // Remove in production - only for testing
      resetToken,
    };
  }

  // ================================
  // RESET PASSWORD
  // ================================
  async resetPassword(dto: ResetPasswordDto) {
    try {
      const payload = this.jwtService.verify(dto.token, {
        secret: this.configService.get<string>('JWT_RESET_SECRET') || this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.userModel.findById(payload.sub).exec();
      if (!user || !user.resetPasswordToken || !user.resetPasswordExpires) {
        throw new BadRequestException('Invalid or expired reset token');
      }

      // Check if token is expired
      if (new Date() > user.resetPasswordExpires) {
        throw new BadRequestException('Reset token has expired');
      }

      // Verify the reset token
      const isMatch = await bcrypt.compare(dto.token, user.resetPasswordToken);
      if (!isMatch) {
        throw new BadRequestException('Invalid reset token');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

      // Update password and clear reset token
      await this.userModel.findByIdAndUpdate(user._id, {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
        refreshToken: null, // Invalidate all sessions
      });

      return { message: 'Password reset successfully' };
    } catch (error) {
      throw new BadRequestException('Invalid or expired reset token');
    }
  }

  // ================================
  // GET CURRENT USER
  // ================================
  async getCurrentUser(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password: _pwd, refreshToken: _rt, resetPasswordToken: _rpt, resetPasswordExpires: _rpe, ...safe } = user.toObject();
    return {
      message: 'User retrieved successfully',
      user: safe,
    };
  }

  // ================================
  // USER MANAGEMENT - ADMIN ONLY
  // ================================

  async createUser(dto: CreateUserDto) {
    const existingUser = await this.userModel.findOne({ email: dto.email }).exec();
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newUser = new this.userModel({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: dto.role || 'MANAGER',
    });

    await newUser.save();

    const { password: _pwd, refreshToken: _rt, resetPasswordToken: _rpt, resetPasswordExpires: _rpe, ...safe } = newUser.toObject();
    return {
      message: 'User created successfully',
      user: safe,
    };
  }

  async getAllUsers(page: number = 1, limit: number = 10, role?: string) {
    const skip = (page - 1) * limit;
    const filter: any = {};
    
    if (role) {
      filter.role = role;
    }

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    // Transform _id to id for frontend compatibility
    const transformedUsers = users.map((user: any) => ({
      ...user,
      id: user._id.toString(),
    }));

    return {
      message: 'Users retrieved successfully',
      data: transformedUsers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(id: string) {
    const user = await this.userModel
      .findById(id)
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
      .exec();
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User retrieved successfully',
      user,
    };
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if email is being updated and if it's already taken
    if (dto.email && dto.email !== user.email) {
      const existingUser = await this.userModel.findOne({ email: dto.email }).exec();
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
    }

    const updateData: any = {};
    if (dto.name) updateData.name = dto.name;
    if (dto.email) updateData.email = dto.email;
    if (dto.role) updateData.role = dto.role;

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
      .exec();

    return {
      message: 'User updated successfully',
      user: updatedUser,
    };
  }

  async deleteUser(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userModel.findByIdAndDelete(id).exec();

    return {
      message: 'User deleted successfully',
    };
  }

  // ================================
  // ROLE MANAGEMENT
  // ================================

  async changeUserRole(id: string, role: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate role
    const validRoles = ['ADMIN', 'MANAGER', ];
    if (!validRoles.includes(role)) {
      throw new BadRequestException(`Invalid role. Valid roles are: ${validRoles.join(', ')}`);
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, { role }, { new: true })
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
      .exec();

    return {
      message: 'User role updated successfully',
      user: updatedUser,
    };
  }

  // ================================
  // PROFILE MANAGEMENT
  // ================================

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if email is being updated and if it's already taken
    if (dto.email && dto.email !== user.email) {
      const existingUser = await this.userModel.findOne({ email: dto.email }).exec();
      if (existingUser) {
        throw new ConflictException('Email already registered');
      }
    }

    const updateData: any = {};
    if (dto.name) updateData.name = dto.name;
    if (dto.email) updateData.email = dto.email;
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, 10);
      // Invalidate all sessions when password changes
      updateData.refreshToken = null;
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(userId, updateData, { new: true })
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
      .exec();

    return {
      message: 'Profile updated successfully',
      user: updatedUser,
    };
  }

  async deleteMyAccount(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userModel.findByIdAndDelete(userId).exec();

    return {
      message: 'Account deleted successfully',
    };
  }

  // ================================
  // UPDATE USER PREFERENCES
  // ================================
  async updatePreferences(userId: string, dto: UpdatePreferencesDto) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Merge existing preferences with new ones
    const currentPreferences = user.preferences || {};
    const updatedPreferences = {
      ...currentPreferences,
      ...dto,
    };

    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        userId,
        { preferences: updatedPreferences },
        { new: true },
      )
      .select('-password -refreshToken -resetPasswordToken -resetPasswordExpires')
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'Preferences updated successfully',
      preferences: updatedUser.preferences,
    };
  }
}
