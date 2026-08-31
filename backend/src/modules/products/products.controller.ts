import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Query,
  Patch,
  ParseIntPipe,
} from '@nestjs/common';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../users/enums/role.enum';
import { FilterProductsDto } from './dto/filter-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateProductOptionValueDto } from './dto/create-product-option-value.dto';
import { CreateProductOptionDto } from './dto/create-product-option.dto';
import { CreateProductConfigurationDto } from './dto/create-product-configuration.dto';
import { CreateProductColorDto } from './dto/create-product-color.dto';
import { UpdateProductConfigurationDto } from './dto/update-product-configuration.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Query() filters: FilterProductsDto) {
    return this.productsService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(Number(id));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COLLABORATOR)
  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COLLABORATOR)
  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateProductDto) {
    return this.productsService.update(+id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(Number(id));
  }

  @Post(':productId/options')
  createOption(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateProductOptionDto,
  ) {
    return this.productsService.createOption(productId, dto);
  }

  @Post(':productId/options/:optionId/values')
  createOptionValue(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('optionId', ParseIntPipe) optionId: number,
    @Body() dto: CreateProductOptionValueDto,
  ) {
    return this.productsService.createOptionValue(productId, optionId, dto);
  }
  @Post(':productId/configurations')
  createConfiguration(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateProductConfigurationDto,
  ) {
    return this.productsService.createConfiguration(productId, dto);
  }

  @Get(':productId/options')
  findOptions(@Param('productId', ParseIntPipe) productId: number) {
    return this.productsService.findOptions(productId);
  }

  @Get(':productId/configurations')
  findConfigurations(@Param('productId', ParseIntPipe) productId: number) {
    return this.productsService.findConfigurations(productId);
  }

  @Post(':productId/colors')
  createColor(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateProductColorDto,
  ) {
    return this.productsService.createColor(productId, dto);
  }
  @Get(':productId/colors')
  findColors(@Param('productId', ParseIntPipe) productId: number) {
    return this.productsService.findColors(productId);
  }

  @Post(':productId/colors/:colorId/images')
  addColorImage(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('colorId', ParseIntPipe) colorId: number,
    @Body('imageUrl') imageUrl: string,
  ) {
    return this.productsService.addColorImage(productId, colorId, imageUrl);
  }

  @Delete(':productId/colors/:colorId/images/:imageId')
  deleteColorImage(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('colorId', ParseIntPipe) colorId: number,
    @Param('imageId', ParseIntPipe) imageId: number,
  ) {
    return this.productsService.deleteColorImage(productId, colorId, imageId);
  }

  @Delete(':productId/colors/:colorId')
  deleteColor(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('colorId', ParseIntPipe) colorId: number,
  ) {
    return this.productsService.deleteColor(productId, colorId);
  }

  @Delete(':productId/options/:optionId/values/:valueId')
  deleteOptionValue(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('optionId', ParseIntPipe) optionId: number,
    @Param('valueId', ParseIntPipe) valueId: number,
  ) {
    return this.productsService.deleteOptionValue(productId, optionId, valueId);
  }

  @Delete(':productId/options/:optionId')
  deleteOption(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('optionId', ParseIntPipe) optionId: number,
  ) {
    return this.productsService.deleteOption(productId, optionId);
  }

  @Patch(':productId/configurations/:configurationId/status')
  toggleConfigurationStatus(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('configurationId', ParseIntPipe)
    configurationId: number,
  ) {
    return this.productsService.toggleConfigurationStatus(
      productId,
      configurationId,
    );
  }

  @Patch(':productId/configurations/:configurationId')
  updateConfiguration(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('configurationId', ParseIntPipe)
    configurationId: number,
    @Body() dto: UpdateProductConfigurationDto,
  ) {
    return this.productsService.updateConfiguration(
      productId,
      configurationId,
      dto,
    );
  }
}
