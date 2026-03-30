import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PortalService } from './portal.service';
import { CreatePortalPageDto, UpdatePortalPageDto } from './dto/portal-page.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Portal')
@Controller('portal')
export class PortalController {
  constructor(private readonly portalService: PortalService) {}

  // ===============================
  // CREATE PORTAL PAGE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('pages')
  @ApiOperation({ summary: 'Create portal page (Admin only)' })
  @ApiResponse({ status: 201, description: 'Page created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 409, description: 'Page slug already exists' })
  async createPage(@Body() dto: CreatePortalPageDto, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.createPage(dto, userId);
  }

  // ===============================
  // GET ALL PAGES
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('pages')
  @ApiOperation({ summary: 'Get all portal pages' })
  @ApiResponse({ status: 200, description: 'Pages retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllPages(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('isActive') isActive?: string,
    @Query('isPublic') isPublic?: string,
    @Query('tags') tags?: string,
  ) {
    const filters: any = {};
    if (isActive !== undefined) filters.isActive = isActive === 'true';
    if (isPublic !== undefined) filters.isPublic = isPublic === 'true';
    if (tags) filters.tags = tags.split(',');
    
    return this.portalService.getAllPages(page, limit, filters);
  }

  // ===============================
  // GET PAGE BY SLUG (PUBLIC)
  // ===============================
  @Get('pages/slug/:slug')
  @ApiOperation({ summary: 'Get page by slug (public access)' })
  @ApiResponse({ status: 200, description: 'Page retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async getPageBySlug(
    @Param('slug') slug: string,
    @Query('includeInactive') includeInactive?: string,
  ) {
    const includeInactiveBool = includeInactive === 'true';
    return this.portalService.getPageBySlug(slug, includeInactiveBool);
  }

  // ===============================
  // GET PAGE BY ID
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('pages/:id')
  @ApiOperation({ summary: 'Get page by ID' })
  @ApiResponse({ status: 200, description: 'Page retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async getPageById(@Param('id') id: string) {
    return this.portalService.getPageById(id);
  }

  // ===============================
  // UPDATE PAGE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Put('pages/:id')
  @ApiOperation({ summary: 'Update portal page (Admin only)' })
  @ApiResponse({ status: 200, description: 'Page updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  @ApiResponse({ status: 409, description: 'Page slug already exists' })
  async updatePage(
    @Param('id') id: string,
    @Body() dto: UpdatePortalPageDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.portalService.updatePage(id, dto, userId);
  }

  // ===============================
  // DELETE PAGE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Delete('pages/:id')
  @ApiOperation({ summary: 'Delete portal page (Admin only)' })
  @ApiResponse({ status: 200, description: 'Page deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async deletePage(@Param('id') id: string) {
    return this.portalService.deletePage(id);
  }

  // ===============================
  // SEARCH PAGES
  // ===============================
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @Get('pages/search/:query')
  @ApiOperation({ summary: 'Search portal pages' })
  @ApiResponse({ status: 200, description: 'Search results retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async searchPages(
    @Param('query') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.portalService.searchPages(query, page, limit);
  }

  // ===============================
  // PUBLISH PAGE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Patch('pages/:id/publish')
  @ApiOperation({ summary: 'Publish portal page (Admin only)' })
  @ApiResponse({ status: 200, description: 'Page published successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async publishPage(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.publishPage(id, userId);
  }

  // ===============================
  // UNPUBLISH PAGE
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Patch('pages/:id/unpublish')
  @ApiOperation({ summary: 'Unpublish portal page (Admin only)' })
  @ApiResponse({ status: 200, description: 'Page unpublished successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async unpublishPage(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.unpublishPage(id, userId);
  }

  // ===============================
  // THEME ENDPOINTS
  // ===============================
  @Get('theme')
  @ApiOperation({ summary: 'Get current portal theme' })
  @ApiResponse({ status: 200, description: 'Theme retrieved successfully' })
  async getCurrentTheme() {
    return this.portalService.getCurrentTheme();
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Put('theme/:themeKey')
  @ApiOperation({ summary: 'Update portal theme (Admin only)' })
  @ApiResponse({ status: 200, description: 'Theme updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Theme not found' })
  async updateTheme(
    @Param('themeKey') themeKey: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.portalService.updateTheme(themeKey, dto, userId);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('theme')
  @ApiOperation({ summary: 'Create new portal theme (Admin only)' })
  @ApiResponse({ status: 201, description: 'Theme created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 409, description: 'Theme key already exists' })
  async createTheme(@Body() dto: any, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.createTheme(dto, userId);
  }

  // ===============================
  // ASSET ENDPOINTS
  // ===============================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('assets/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|svg|webp|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|avi|mov)/)) {
          return callback(new Error('Only image, document, and video files are allowed!'), false);
        }
        callback(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    }),
  )
  @ApiOperation({ summary: 'Upload portal asset (Admin only)' })
  @ApiResponse({ status: 201, description: 'Asset uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async uploadAsset(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: any = {},
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.portalService.uploadAsset(file, dto, userId);
  }
  
  @Get('assets')
  @ApiOperation({ summary: 'Get all portal assets' })
  @ApiResponse({ status: 200, description: 'Assets retrieved successfully' })
  async getAllAssets(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('type') type?: string,
    @Query('accessLevel') accessLevel?: string,
    @Query('tags') tags?: string,
  ) {
    const filters: any = {};
    if (type) filters.type = type;
    if (accessLevel) filters.accessLevel = accessLevel;
    if (tags) filters.tags = tags.split(',');
      
    return this.portalService.getAllAssets(page, limit, filters);
  }
  
  @Get('assets/:id')
  @ApiOperation({ summary: 'Get portal asset by ID' })
  @ApiResponse({ status: 200, description: 'Asset retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  async getAssetById(@Param('id') id: string) {
    return this.portalService.getAssetById(id);
  }
  
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Delete('assets/:id')
  @ApiOperation({ summary: 'Delete portal asset (Admin only)' })
  @ApiResponse({ status: 200, description: 'Asset deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Asset not found' })
  async deleteAsset(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.deleteAsset(id, userId);
  }
  
  // ===============================
  // LAYOUT ENDPOINTS
  // ===============================
  @Get('layout')
  @ApiOperation({ summary: 'Get current portal layout' })
  @ApiResponse({ status: 200, description: 'Layout retrieved successfully' })
  async getCurrentLayout() {
    return this.portalService.getCurrentLayout();
  }
  
  @Get('layouts')
  @ApiOperation({ summary: 'Get all portal layouts' })
  @ApiResponse({ status: 200, description: 'Layouts retrieved successfully' })
  async getAllLayouts() {
    return this.portalService.getAllLayouts();
  }
  
  @Get('layouts/:id')
  @ApiOperation({ summary: 'Get portal layout by ID' })
  @ApiResponse({ status: 200, description: 'Layout retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Layout not found' })
  async getLayoutById(@Param('id') id: string) {
    return this.portalService.getLayoutById(id);
  }
  
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Put('layout/:layoutKey')
  @ApiOperation({ summary: 'Update portal layout (Admin only)' })
  @ApiResponse({ status: 200, description: 'Layout updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Layout not found' })
  async updateLayout(
    @Param('layoutKey') layoutKey: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.portalService.updateLayout(layoutKey, dto, userId);
  }
  
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Post('layouts')
  @ApiOperation({ summary: 'Create new portal layout (Admin only)' })
  @ApiResponse({ status: 201, description: 'Layout created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 409, description: 'Layout key already exists' })
  async createLayout(@Body() dto: any, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.createLayout(dto, userId);
  }
  
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Delete('layouts/:id')
  @ApiOperation({ summary: 'Delete portal layout (Admin only)' })
  @ApiResponse({ status: 200, description: 'Layout deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Layout not found' })
  async deleteLayout(@Param('id') id: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.portalService.deleteLayout(id, userId);
  }
}