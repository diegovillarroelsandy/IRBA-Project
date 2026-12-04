import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Category } from '../categories/entity/category.entity';
import { ProductOption } from './entities/product-option.entity';
import { ProductOptionValue } from './entities/product-option-value.entity';
import { ProductConfiguration } from './entities/product-configuration.entity';
import { ProductConfigurationOption } from './entities/product-configuration-option.entity';
import { CreateProductOptionDto } from './dto/create-product-option.dto';
import { CreateProductOptionValueDto } from './dto/create-product-option-value.dto';
import { CreateProductConfigurationDto } from './dto/create-product-configuration.dto';
import { BadRequestException } from '@nestjs/common/exceptions';
import { ProductColor } from './entities/product-color.entity';
import { ProductColorImage } from './entities/product-color-image.entity';
import { CreateProductColorDto } from './dto/create-product-color.dto';
import { UpdateProductConfigurationDto } from './dto/update-product-configuration.dto';
import { getCategoryWithDescendantIds } from '../categories/category-tree.util';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
    @InjectRepository(ProductOption)
    private productOptionRepository: Repository<ProductOption>,

    @InjectRepository(ProductOptionValue)
    private productOptionValueRepository: Repository<ProductOptionValue>,

    @InjectRepository(ProductConfiguration)
    private productConfigurationRepository: Repository<ProductConfiguration>,

    @InjectRepository(ProductColor)
    private productColorRepository: Repository<ProductColor>,

    @InjectRepository(ProductColorImage)
    private productColorImageRepository: Repository<ProductColorImage>,

    @InjectRepository(ProductConfigurationOption)
    private productConfigurationOptionRepository: Repository<ProductConfigurationOption>,
  ) {}

  async create(dto: CreateProductDto) {
    // Ojo: findOneBy({ id: undefined }) devolvería la primera categoría,
    // por eso solo se busca cuando viene un id.
    let category: Category | null = null;

    if (dto.categoryId) {
      category = await this.categoryRepo.findOneBy({ id: dto.categoryId });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    const product = this.productRepository.create({
      ...dto,
      category: category ?? undefined,
    });
    return this.productRepository.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (dto.categoryId) {
      const category = await this.categoryRepo.findOneBy({
        id: dto.categoryId,
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      product.category = category;
    }

    Object.assign(product, {
      name: dto.name ?? product.name,
      description: dto.description ?? product.description,
      price: dto.price ?? product.price,
      stock: dto.stock ?? product.stock,
      imageUrl: dto.imageUrl ?? product.imageUrl,
      isFeatured: dto.isFeatured ?? product.isFeatured,
      isOnSale: dto.isOnSale ?? product.isOnSale,
      discountPercent: dto.discountPercent ?? product.discountPercent,
    });

    return this.productRepository.save(product);
  }

  async findAll(filters: FilterProductsDto) {
    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    if (filters.search) {
      const search = filters.search.trim();

      query.andWhere(
        `(LOWER(product.name) LIKE LOWER(:search)
      OR CAST(product.id AS TEXT) LIKE :search)`,
        {
          search: `%${search}%`,
        },
      );
    }

    // 'true' filtra los marcados y 'false' los no marcados.
    if (filters.featured === 'true' || filters.featured === 'false') {
      query.andWhere('product.isFeatured = :featured', {
        featured: filters.featured === 'true',
      });
    }

    if (filters.onSale === 'true' || filters.onSale === 'false') {
      query.andWhere('product.isOnSale = :onSale', {
        onSale: filters.onSale === 'true',
      });
    }

    if (filters.category) {
      const categoryIds = await getCategoryWithDescendantIds(
        this.categoryRepo,
        Number(filters.category),
      );

      query.andWhere('category.id IN (:...categoryIds)', { categoryIds });
    }

    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;

    // Orden estable: sin él, la paginación puede repetir u omitir productos.
    query.orderBy('product.id', 'DESC');
    query.skip((page - 1) * limit).take(limit);
    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  findOne(id: number) {
    return this.productRepository.findOneBy({ id });
  }

  async remove(id: number) {
    const product = await this.productRepository.findOneBy({
      id,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.remove(product);

    return {
      message: 'Product deleted successfully',
    };
  }

  async createOption(productId: number, dto: CreateProductOptionDto) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const option = this.productOptionRepository.create({
      name: dto.name,
      product,
    });

    return this.productOptionRepository.save(option);
  }

  async createOptionValue(
    productId: number,
    optionId: number,
    dto: CreateProductOptionValueDto,
  ) {
    const option = await this.productOptionRepository.findOne({
      where: {
        id: optionId,
        product: {
          id: productId,
        },
      },
      relations: ['product'],
    });

    if (!option) {
      throw new NotFoundException('Opción no encontrada para este producto');
    }

    const value = this.productOptionValueRepository.create({
      value: dto.value,
      option,
    });

    return this.productOptionValueRepository.save(value);
  }

  async createConfiguration(
    productId: number,
    dto: CreateProductConfigurationDto,
  ) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const optionValues = await this.productOptionValueRepository.find({
      where: dto.optionValueIds.map((id) => ({
        id,
      })),
      relations: ['option', 'option.product'],
    });

    if (optionValues.length !== dto.optionValueIds.length) {
      throw new BadRequestException('Uno o más valores de opción no existen');
    }

    const belongsToProduct = optionValues.every(
      (optionValue) => optionValue.option.product.id === productId,
    );

    if (!belongsToProduct) {
      throw new BadRequestException(
        'Uno o más valores no pertenecen a este producto',
      );
    }

    const optionIds = optionValues.map((optionValue) => optionValue.option.id);

    const uniqueOptionIds = new Set(optionIds);

    if (uniqueOptionIds.size !== optionIds.length) {
      throw new BadRequestException(
        'Una configuración no puede tener dos valores de la misma opción',
      );
    }

    const existingConfigurations =
      await this.productConfigurationRepository.find({
        where: {
          product: {
            id: productId,
          },
        },
        relations: ['options', 'options.optionValue'],
      });

    const incomingValueIds = [...dto.optionValueIds].sort((a, b) => a - b);

    const duplicate = existingConfigurations.some((configuration) => {
      const existingValueIds = configuration.options
        .map((item) => item.optionValue.id)
        .sort((a, b) => a - b);

      if (existingValueIds.length !== incomingValueIds.length) {
        return false;
      }

      return existingValueIds.every(
        (id, index) => id === incomingValueIds[index],
      );
    });

    if (duplicate) {
      throw new BadRequestException(
        'Ya existe una configuración con esta combinación de opciones',
      );
    }

    const configuration = this.productConfigurationRepository.create({
      price: dto.price,
      product,
    });

    const savedConfiguration =
      await this.productConfigurationRepository.save(configuration);

    const configurationOptions = optionValues.map((optionValue) =>
      this.productConfigurationOptionRepository.create({
        configuration: savedConfiguration,
        option: optionValue.option,
        optionValue,
      }),
    );

    await this.productConfigurationOptionRepository.save(configurationOptions);

    return this.productConfigurationRepository.findOne({
      where: {
        id: savedConfiguration.id,
      },
      relations: ['options', 'options.option', 'options.optionValue'],
    });
  }

  async findOptions(productId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.productOptionRepository.find({
      where: {
        product: {
          id: productId,
        },
      },
      relations: ['values'],
      order: {
        id: 'ASC',
      },
    });
  }

  async findConfigurations(productId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.productConfigurationRepository.find({
      where: {
        product: {
          id: productId,
        },
      },
      relations: ['options', 'options.option', 'options.optionValue'],
      order: {
        id: 'ASC',
      },
    });
  }

  async createColor(productId: number, dto: CreateProductColorDto) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    const color = this.productColorRepository.create({
      name: dto.name,
      product,
    });

    return this.productColorRepository.save(color);
  }

  async findColors(productId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return this.productColorRepository.find({
      where: {
        product: {
          id: productId,
        },
      },
      relations: ['images'],
      order: {
        id: 'ASC',
      },
    });
  }
  async addColorImage(productId: number, colorId: number, imageUrl: string) {
    const color = await this.productColorRepository.findOne({
      where: {
        id: colorId,
        product: {
          id: productId,
        },
      },
    });

    if (!color) {
      throw new NotFoundException('Color no encontrado para este producto');
    }

    const image = this.productColorImageRepository.create({
      imageUrl,
      color,
    });

    return this.productColorImageRepository.save(image);
  }

  async deleteColorImage(productId: number, colorId: number, imageId: number) {
    const image = await this.productColorImageRepository.findOne({
      where: {
        id: imageId,
        color: {
          id: colorId,
          product: {
            id: productId,
          },
        },
      },
      relations: ['color', 'color.product'],
    });

    if (!image) {
      throw new NotFoundException(
        'Imagen no encontrada para este color y producto',
      );
    }

    await this.productColorImageRepository.remove(image);

    return {
      message: 'Imagen eliminada correctamente',
    };
  }

  async deleteColor(productId: number, colorId: number) {
    const color = await this.productColorRepository.findOne({
      where: {
        id: colorId,
        product: {
          id: productId,
        },
      },
      relations: ['product'],
    });

    if (!color) {
      throw new NotFoundException('Color no encontrado para este producto');
    }

    await this.productColorRepository.remove(color);

    return {
      message: 'Color eliminado correctamente',
    };
  }

  async deleteOptionValue(
    productId: number,
    optionId: number,
    valueId: number,
  ) {
    const value = await this.productOptionValueRepository.findOne({
      where: {
        id: valueId,
        option: {
          id: optionId,
          product: {
            id: productId,
          },
        },
      },
      relations: ['option', 'option.product'],
    });

    if (!value) {
      throw new NotFoundException('Valor no encontrado para esta opción');
    }

    await this.productOptionValueRepository.remove(value);

    return {
      message: 'Valor eliminado correctamente',
    };
  }

  async deleteOption(productId: number, optionId: number) {
    const option = await this.productOptionRepository.findOne({
      where: {
        id: optionId,
        product: {
          id: productId,
        },
      },
      relations: ['product'],
    });

    if (!option) {
      throw new NotFoundException('Opción no encontrada para este producto');
    }

    await this.productOptionRepository.remove(option);

    return {
      message: 'Opción eliminada correctamente',
    };
  }

  async toggleConfigurationStatus(productId: number, configurationId: number) {
    const configuration = await this.productConfigurationRepository.findOne({
      where: {
        id: configurationId,
        product: {
          id: productId,
        },
      },
      relations: ['product'],
    });

    if (!configuration) {
      throw new NotFoundException(
        'Configuración no encontrada para este producto',
      );
    }

    configuration.isActive = !configuration.isActive;

    return this.productConfigurationRepository.save(configuration);
  }

  async updateConfiguration(
    productId: number,
    configurationId: number,
    dto: UpdateProductConfigurationDto,
  ) {
    const configuration = await this.productConfigurationRepository.findOne({
      where: {
        id: configurationId,
        product: {
          id: productId,
        },
      },
      relations: [
        'product',
        'options',
        'options.option',
        'options.optionValue',
      ],
    });

    if (!configuration) {
      throw new NotFoundException('Configuración no encontrada');
    }

    if (dto.price !== undefined) {
      configuration.price = dto.price;
    }

    return this.productConfigurationRepository.save(configuration);
  }
}
