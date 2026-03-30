import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PortalPage, PortalPageDocument } from './schemas/portal-page.schema';
import { PortalTheme, PortalThemeDocument } from './schemas/portal-theme.schema';
import { PortalAsset, PortalAssetDocument } from './schemas/portal-asset.schema';
import { PortalLayout, PortalLayoutDocument } from './schemas/portal-layout.schema';
import { CreatePortalPageDto } from './dto/portal-page.dto';
import { UpdatePortalPageDto } from './dto/portal-page.dto';

@Injectable()
export class PortalService {
  constructor(
    @InjectModel(PortalPage.name) private portalPageModel: Model<PortalPageDocument>,
    @InjectModel(PortalTheme.name) private portalThemeModel: Model<PortalThemeDocument>,
    @InjectModel(PortalAsset.name) private portalAssetModel: Model<PortalAssetDocument>,
    @InjectModel(PortalLayout.name) private portalLayoutModel: Model<PortalLayoutDocument>,
  ) {}

  // ================================
  // CREATE PORTAL PAGE
  // ================================
  async createPage(dto: CreatePortalPageDto, userId: string) {
    // Check if slug already exists
    const existingPage = await this.portalPageModel.findOne({ slug: dto.slug }).exec();
    if (existingPage) {
      throw new ConflictException(`Page with slug '${dto.slug}' already exists`);
    }

    const newPage = new this.portalPageModel({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
      publishedAt: dto.isPublic ? new Date() : undefined,
    });

    await newPage.save();

    return {
      message: 'Portal page created successfully',
      page: newPage,
    };
  }

  // ================================
  // GET ALL PAGES
  // ================================
  async getAllPages(page: number = 1, limit: number = 10, filters?: { 
    isActive?: boolean; 
    isPublic?: boolean;
    tags?: string[];
  }) {
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    if (filters?.isActive !== undefined) {
      query.isActive = filters.isActive;
    }
    
    if (filters?.isPublic !== undefined) {
      query.isPublic = filters.isPublic;
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags };
    }
    
    const [pages, total] = await Promise.all([
      this.portalPageModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean()
        .exec(),
      this.portalPageModel.countDocuments(query).exec(),
    ]);
    
    return {
      message: 'Portal pages retrieved successfully',
      data: pages,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ================================
  // GET PAGE BY SLUG
  // ================================
  async getPageBySlug(slug: string, includeInactive: boolean = false) {
    const query: any = { slug };
    if (!includeInactive) {
      query.isActive = true;
    }
    
    const page = await this.portalPageModel.findOne(query).exec();
    if (!page) {
      throw new NotFoundException(`Page with slug '${slug}' not found`);
    }
    
    return {
      message: 'Page retrieved successfully',
      page,
    };
  }

  // ================================
  // GET PAGE BY ID
  // ================================
  async getPageById(id: string) {
    const page = await this.portalPageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }
    
    return {
      message: 'Page retrieved successfully',
      page,
    };
  }

  // ================================
  // UPDATE PAGE
  // ================================
  async updatePage(id: string, dto: UpdatePortalPageDto, userId: string) {
    const page = await this.portalPageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }

    // Check if new slug already exists (if slug is being updated)
    if (dto.slug && dto.slug !== page.slug) {
      const existingPage = await this.portalPageModel.findOne({ slug: dto.slug }).exec();
      if (existingPage) {
        throw new ConflictException(`Page with slug '${dto.slug}' already exists`);
      }
    }

    const updateData: any = { ...dto, updatedBy: userId };
    
    // Update publishedAt if isPublic changes to true
    if (dto.isPublic === true && !page.isPublic) {
      updateData.publishedAt = new Date();
    }

    const updatedPage = await this.portalPageModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    return {
      message: 'Page updated successfully',
      page: updatedPage,
    };
  }

  // ================================
  // DELETE PAGE
  // ================================
  async deletePage(id: string) {
    const page = await this.portalPageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }

    await this.portalPageModel.findByIdAndDelete(id).exec();

    return {
      message: 'Page deleted successfully',
    };
  }

  // ================================
  // SEARCH PAGES
  // ================================
  async searchPages(query: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const searchQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { content: { $regex: query, $options: 'i' } },
        { tags: { $in: [new RegExp(query, 'i')] } }
      ],
      isActive: true
    };

    const [pages, total] = await Promise.all([
      this.portalPageModel
        .find(searchQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean()
        .exec(),
      this.portalPageModel.countDocuments(searchQuery).exec(),
    ]);
    
    return {
      message: 'Search results retrieved successfully',
      data: pages,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ================================
  // PUBLISH PAGE
  // ================================
  async publishPage(id: string, userId: string) {
    const page = await this.portalPageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }

    // Update page to be public and active
    const updatedPage = await this.portalPageModel
      .findByIdAndUpdate(
        id,
        {
          isPublic: true,
          isActive: true,
          publishedAt: new Date(),
          updatedBy: userId
        },
        { new: true }
      )
      .exec();

    return {
      message: 'Page published successfully',
      page: updatedPage,
    };
  }

  // ================================
  // UNPUBLISH PAGE
  // ================================
  async unpublishPage(id: string, userId: string) {
    const page = await this.portalPageModel.findById(id).exec();
    if (!page) {
      throw new NotFoundException('Page not found');
    }

    // Update page to be private
    const updatedPage = await this.portalPageModel
      .findByIdAndUpdate(
        id,
        {
          isPublic: false,
          updatedBy: userId
        },
        { new: true }
      )
      .exec();

    return {
      message: 'Page unpublished successfully',
      page: updatedPage,
    };
  }

  // ================================
  // THEME METHODS
  // ================================
  async getCurrentTheme() {
    const theme = await this.portalThemeModel
      .findOne({ isActive: true, isDefault: true })
      .exec();
    
    if (!theme) {
      // Return default theme if none found
      return {
        message: 'Default theme returned',
        theme: {
          name: 'Default Theme',
          themeKey: 'default',
          primaryColor: '#007bff',
          secondaryColor: '#28a745',
          backgroundColor: '#ffffff',
          sidebarColor: '#f8f9fa',
          textColor: '#343a40',
          mutedTextColor: '#6c757d',
          isActive: true,
          isDefault: true
        }
      };
    }

    return {
      message: 'Current theme retrieved successfully',
      theme,
    };
  }

  async updateTheme(themeKey: string, dto: any, userId: string) {
    // First, save to portalThemeModel (original behavior)
    let theme = await this.portalThemeModel.findOne({ themeKey }).exec();
    
    if (!theme) {
      theme = new this.portalThemeModel({
        ...dto,
        themeKey,
        name: dto.name || 'Default Theme',
        isActive: true,
        isDefault: true,
        createdBy: userId,
        updatedBy: userId,
      });
      await theme.save();
    } else {
      theme = await this.portalThemeModel
        .findOneAndUpdate(
          { themeKey },
          { ...dto, updatedBy: userId },
          { new: true }
        )
        .exec();
    }

    // Also save/update as a page in portalpages collection
    const pageSlug = `theme-${themeKey}`;
    let page = await this.portalPageModel.findOne({ slug: pageSlug }).exec();
    
    const pageContent = {
      primaryColor: dto.primaryColor,
      secondaryColor: dto.secondaryColor,
      backgroundColor: dto.backgroundColor,
      textColor: dto.textColor,
      fontFamily: dto.fontFamily,
      logoUrl: dto.logoUrl,
      faviconUrl: dto.faviconUrl,
      customCss: dto.customCss,
      type: 'theme'
    };

    if (!page) {
      // Create new page
      page = new this.portalPageModel({
        title: dto.name || 'Theme Page',
        slug: pageSlug,
        content: JSON.stringify(pageContent),
        isPublic: false, // Default to unpublished
        isActive: true,
        metadata: pageContent,
        createdBy: userId,
        updatedBy: userId,
      });
      await page.save();
    } else {
      // Update existing page (preserve isPublic status)
      page = await this.portalPageModel
        .findOneAndUpdate(
          { slug: pageSlug },
          {
            content: JSON.stringify(pageContent),
            metadata: pageContent,
            updatedBy: userId,
          },
          { new: true }
        )
        .exec();
    }

    return {
      message: 'Theme saved successfully and synced to Portal Pages',
      theme,
      page,
    };
    
  }

  async createTheme(dto: any, userId: string) {
    // Check if themeKey already exists
    const existingTheme = await this.portalThemeModel
      .findOne({ themeKey: dto.themeKey })
      .exec();
    
    if (existingTheme) {
      throw new ConflictException(`Theme with key '${dto.themeKey}' already exists`);
    }

    const newTheme = new this.portalThemeModel({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
    });

    await newTheme.save();

    return {
      message: 'Theme created successfully',
      theme: newTheme,
    };
  }

  // ================================
  // ASSET METHODS
  // ================================
  async uploadAsset(file: Express.Multer.File, dto: any, userId: string) {
    // Determine asset type from MIME type
    let assetType: 'image' | 'document' | 'video' | 'other' = 'other';
    if (file.mimetype.startsWith('image/')) {
      assetType = 'image';
    } else if (file.mimetype.startsWith('video/')) {
      assetType = 'video';
    } else if (file.mimetype.startsWith('application/') || file.mimetype.startsWith('text/')) {
      assetType = 'document';
    }

    const assetData = {
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      url: `/uploads/${file.filename}`,
      type: dto.type || assetType,
      altText: dto.altText,
      description: dto.description,
      tags: dto.tags || [],
      accessLevel: dto.accessLevel || 'public',
      uploadedBy: userId,
    };

    const newAsset = new this.portalAssetModel(assetData);
    await newAsset.save();

    // Also create a page in portalpages to store the asset
    const pageSlug = `asset-${file.filename.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`;
    const pageContent = {
      filename: file.filename,
      originalName: file.originalname,
      url: `/uploads/${file.filename}`,
      fullUrl: `http://localhost:3000/uploads/${file.filename}`,
      mimeType: file.mimetype,
      size: file.size,
      type: dto.type || assetType,
      altText: dto.altText,
      description: dto.description,
      assetType: 'asset'
    };

    const assetPage = new this.portalPageModel({
      title: dto.altText || file.originalname || 'Asset Page',
      slug: pageSlug,
      content: JSON.stringify(pageContent),
      isPublic: false, // Default to unpublished
      isActive: true,
      metadata: pageContent,
      createdBy: userId,
      updatedBy: userId,
    });
    await assetPage.save();

    return {
      message: 'Asset uploaded successfully and saved to Portal Pages',
      asset: {
        ...newAsset.toObject(),
        url: `http://localhost:3000${newAsset.url}`
      },
      page: assetPage,
    };
  }

  async getAllAssets(page: number = 1, limit: number = 10, filters?: { 
    type?: string; 
    accessLevel?: string;
    tags?: string[];
  }) {
    const skip = (page - 1) * limit;
    
    const query: any = { isActive: true };
    
    if (filters?.type) {
      query.type = filters.type;
    }
    
    if (filters?.accessLevel) {
      query.accessLevel = filters.accessLevel;
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags };
    }
    
    const [assets, total] = await Promise.all([
      this.portalAssetModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean()
        .exec(),
      this.portalAssetModel.countDocuments(query).exec(),
    ]);
    
    // Add full URL to each asset
    const assetsWithUrls = assets.map(asset => ({
      ...asset,
      url: `http://localhost:3000${asset.url}`
    }));
    
    return {
      message: 'Assets retrieved successfully',
      data: assetsWithUrls,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAssetById(id: string) {
    const asset = await this.portalAssetModel.findById(id).exec();
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    
    return {
      message: 'Asset retrieved successfully',
      asset: {
        ...asset.toObject(),
        url: `http://localhost:3000${asset.url}`
      },
    };
  }

  async deleteAsset(id: string, userId: string) {
    const asset = await this.portalAssetModel.findById(id).exec();
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // TODO: Delete file from filesystem
    // const fs = require('fs');
    // fs.unlinkSync(asset.path);

    await this.portalAssetModel.findByIdAndDelete(id).exec();

    return {
      message: 'Asset deleted successfully',
    };
  }

  // ================================
  // LAYOUT METHODS
  // ================================
  async getCurrentLayout() {
    const layout = await this.portalLayoutModel
      .findOne({ isActive: true, isDefault: true })
      .exec();
    
    if (!layout) {
      // Return default layout if none found
      return {
        message: 'Default layout returned',
        layout: {
          layoutKey: 'default-layout',
          name: 'Default Layout',
          header: { showLogo: true, showNavigation: true, position: 'top' },
          sidebar: { show: true, position: 'left', width: '250px', collapsible: true },
          footer: { show: true, position: 'static', showCopyright: true },
          grid: { columns: 12, gap: '1rem', alignment: 'left' },
          typography: { fontFamily: 'Arial, sans-serif', fontSize: '16px' },
          isActive: true,
          isDefault: true
        }
      };
    }

    return {
      message: 'Current layout retrieved successfully',
      layout,
    };
  }

  async updateLayout(layoutKey: string, dto: any, userId: string) {
    // First, save to portalLayoutModel (original behavior)
    let layout = await this.portalLayoutModel.findOne({ layoutKey }).exec();
    
    if (!layout) {
      // If setting as default, unset other defaults
      if (dto.isDefault) {
        await this.portalLayoutModel.updateMany(
          { isDefault: true },
          { isDefault: false }
        ).exec();
      }
      
      layout = new this.portalLayoutModel({
        ...dto,
        layoutKey,
        name: dto.name || 'Default Layout',
        isActive: true,
        isDefault: true,
        createdBy: userId,
        updatedBy: userId,
      });
      await layout.save();
    } else {
      // If setting as default, unset other defaults
      if (dto.isDefault) {
        await this.portalLayoutModel.updateMany(
          { isDefault: true },
          { isDefault: false }
        ).exec();
      }

      layout = await this.portalLayoutModel
        .findOneAndUpdate(
          { layoutKey },
          { ...dto, updatedBy: userId },
          { new: true }
        )
        .exec();
    }

    // Also save/update as a page in portalpages collection
    const pageSlug = `layout-${layoutKey}`;
    let page = await this.portalPageModel.findOne({ slug: pageSlug }).exec();
    
    const pageContent = {
      layout: dto.layout,
      showLogo: dto.showLogo,
      showFooter: dto.showFooter,
      footerText: dto.footerText,
      backgroundImage: dto.backgroundImage,
      customHeader: dto.customHeader,
      customFooter: dto.customFooter,
      type: 'layout'
    };

    if (!page) {
      // Create new page
      page = new this.portalPageModel({
        title: dto.name || 'Layout Page',
        slug: pageSlug,
        content: JSON.stringify(pageContent),
        isPublic: false, // Default to unpublished
        isActive: true,
        metadata: pageContent,
        createdBy: userId,
        updatedBy: userId,
      });
      await page.save();
    } else {
      // Update existing page (preserve isPublic status)
      page = await this.portalPageModel
        .findOneAndUpdate(
          { slug: pageSlug },
          {
            content: JSON.stringify(pageContent),
            metadata: pageContent,
            updatedBy: userId,
          },
          { new: true }
        )
        .exec();
    }

    return {
      message: 'Layout saved successfully and synced to Portal Pages',
      layout,
      page,
    };
  }

  async createLayout(dto: any, userId: string) {
    // Check if layoutKey already exists
    const existingLayout = await this.portalLayoutModel
      .findOne({ layoutKey: dto.layoutKey })
      .exec();
    
    if (existingLayout) {
      throw new ConflictException(`Layout with key '${dto.layoutKey}' already exists`);
    }

    // If setting as default, unset other defaults
    if (dto.isDefault) {
      await this.portalLayoutModel.updateMany(
        { isDefault: true },
        { isDefault: false }
      ).exec();
    }

    const newLayout = new this.portalLayoutModel({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
    });

    await newLayout.save();

    return {
      message: 'Layout created successfully',
      layout: newLayout,
    };
  }

  async getAllLayouts() {
    const layouts = await this.portalLayoutModel.find().exec();
    
    return {
      message: 'Layouts retrieved successfully',
      data: layouts,
    };
  }

  async getLayoutById(id: string) {
    const layout = await this.portalLayoutModel.findById(id).exec();
    if (!layout) {
      throw new NotFoundException('Layout not found');
    }
    
    return {
      message: 'Layout retrieved successfully',
      layout,
    };
  }

  async deleteLayout(id: string, userId: string) {
    const layout = await this.portalLayoutModel.findById(id).exec();
    if (!layout) {
      throw new NotFoundException('Layout not found');
    }

    await this.portalLayoutModel.findByIdAndDelete(id).exec();

    return {
      message: 'Layout deleted successfully',
    };
  }
}