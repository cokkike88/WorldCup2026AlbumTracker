import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ShareService } from './share.service';

@Controller('share')
export class ShareController {
  constructor(private readonly shareService: ShareService) {}

  @Post()
  @UseGuards(AuthGuard)
  createShareLink(@CurrentUser() user: any) {
    return this.shareService.createShareLink(
      user.uid,
      user.name || user.email || 'Anonymous',
    );
  }

  @Get(':code')
  getSharedCollection(@Param('code') code: string) {
    return this.shareService.getSharedCollection(code);
  }

  @Get('compare/:code')
  @UseGuards(AuthGuard)
  compareCollections(
    @CurrentUser() user: any,
    @Param('code') code: string,
  ) {
    return this.shareService.compareCollections(user.uid, code);
  }
}
