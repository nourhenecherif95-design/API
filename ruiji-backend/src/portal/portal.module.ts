import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PortalService } from './portal.service';
import { PortalController } from './portal.controller';
import { PortalPage, PortalPageSchema } from './schemas/portal-page.schema';
import { PortalTheme, PortalThemeSchema } from './schemas/portal-theme.schema';
import { PortalAsset, PortalAssetSchema } from './schemas/portal-asset.schema';
import { PortalLayout, PortalLayoutSchema } from './schemas/portal-layout.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PortalPage.name, schema: PortalPageSchema },
      { name: PortalTheme.name, schema: PortalThemeSchema },
      { name: PortalAsset.name, schema: PortalAssetSchema },
      { name: PortalLayout.name, schema: PortalLayoutSchema },
    ]),
  ],
  controllers: [PortalController],
  providers: [PortalService],
  exports: [PortalService],
})
export class PortalModule {}