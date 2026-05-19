import {
  Body,
  Controller,
  Get,
  Patch,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CollectionService } from './collection.service';
import { UpdateCollectionDto, UpdateStickerDto } from './collection.dto';

@Controller('collection')
@UseGuards(AuthGuard)
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get()
  getCollection(@CurrentUser() user: any) {
    return this.collectionService.getCollection(user.uid);
  }

  @Put()
  updateCollection(
    @CurrentUser() user: any,
    @Body() dto: UpdateCollectionDto,
  ) {
    return this.collectionService.updateCollection(
      user.uid,
      dto.stickers,
      user.name || user.email || 'Anonymous',
    );
  }

  @Patch('sticker')
  updateSticker(@CurrentUser() user: any, @Body() dto: UpdateStickerDto) {
    return this.collectionService.updateSticker(
      user.uid,
      dto.stickerId,
      dto.count,
      user.name || user.email || 'Anonymous',
    );
  }
}
