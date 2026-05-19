import { IsNumber, IsObject, IsString, Min } from 'class-validator';

export class UpdateCollectionDto {
  @IsObject()
  stickers: Record<string, number>;
}

export class UpdateStickerDto {
  @IsString()
  stickerId: string;

  @IsNumber()
  @Min(0)
  count: number;
}
