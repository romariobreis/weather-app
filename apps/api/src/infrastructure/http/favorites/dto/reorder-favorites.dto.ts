import { ArrayMaxSize, IsArray, IsNotEmpty, IsString } from 'class-validator';
import { MAX_FAVORITE_LOCATIONS } from '../../../../domain/policies/favorite-location.policy';

export class ReorderFavoritesDto {
  @IsArray()
  @ArrayMaxSize(MAX_FAVORITE_LOCATIONS)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  orderedIds!: string[];
}
