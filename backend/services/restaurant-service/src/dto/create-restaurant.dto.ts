import { RestaurantApplicationFieldsDto } from './restaurant-application.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsLatitude, IsLongitude, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';

export class CreateRestaurantDto extends RestaurantApplicationFieldsDto {
  @ApiProperty({
    description: 'Name of the restaurant.',
    minLength: 2,
    example: 'Sunset Grill',
  })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiPropertyOptional({
    description: 'Optional description for the restaurant.',
    example: 'Neighborhood favorite for fresh seafood and burgers.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Street address for the restaurant location.',
    example: '12 Rue Didouche Mourad, Alger',
  })
  @IsString()
  address!: string;

  @ApiPropertyOptional({
    description: 'Restaurant latitude. Requires longitude.',
    example: 36.7538,
  })
  @ValidateIf((dto: CreateRestaurantDto) => dto.latitude !== undefined || dto.longitude !== undefined)
  @IsLatitude({ message: 'latitude must be a latitude and is required together with longitude' })
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Restaurant longitude. Requires latitude.',
    example: 3.0588,
  })
  @ValidateIf((dto: CreateRestaurantDto) => dto.latitude !== undefined || dto.longitude !== undefined)
  @IsLongitude({ message: 'longitude must be a longitude and is required together with latitude' })
  longitude?: number;
}
