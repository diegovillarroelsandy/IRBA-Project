import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from 'src/modules/products/entities/product.entity';
import { Category } from 'src/modules/categories/entity/category.entity';
import { StoreProductsFilterDto } from './dto/store-products-filter.dto';

import { applyDiscount, getDiscountPercent } from '../products/pricing.util';
import { getCategoryWithDescendantIds } from '../categories/category-tree.util';
@Injectable()
export class StoreService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  async getHome() {
    const featured = await this.productRepo.find({
      where: {
        isFeatured: true,
      },
      take: 8,
    });

    const offers = await this.productRepo.find({
      where: {
        isOnSale: true,
      },
      take: 8,
    });

    const categories = await this.categoryRepo.find({
      take: 10,
    });

    return {
      featured: featured.map((p) => this.mapProduct(p)),
      offers: offers.map((p) => this.mapProduct(p)),
      categories,
    };
  }

  async getProducts(filters: StoreProductsFilterDto) {
    const query = this.productRepo.createQueryBuilder('product');

    query.leftJoinAndSelect('product.category', 'category');

    if (filters.search) {
      query.andWhere('LOWER(product.name) LIKE LOWER(:search)', {
        search: `%${filters.search}%`,
      });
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

    const limit = Number(filters.limit) || 12;

    query.skip((page - 1) * limit);

    query.take(limit);

    query.orderBy('product.id', 'DESC');

    const [products, total] = await query.getManyAndCount();

    return {
      data: products.map((product) => this.mapProduct(product)),
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async getProduct(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // 🔥 relacionados
    const related = await this.productRepo.find({
      where: {
        category: {
          id: product.category?.id,
        },
      },
      relations: ['category'],
      take: 4,
    });

    return {
      product: this.mapProduct(product),

      related: related
        .filter((p) => p.id !== product.id)
        .map((p) => this.mapProduct(p)),
    };
  }

  async getOffers() {
    const products = await this.productRepo.find({
      where: {
        isOnSale: true,
      },
      relations: ['category'],
    });

    return products.map((product) => this.mapProduct(product));
  }

  async getCategories() {
    return this.categoryRepo.find({
      relations: ['children'],
    });
  }
  private mapProduct(product: Product) {
    const discountPercent = getDiscountPercent(product);

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      discountPercent,
      finalPrice: applyDiscount(Number(product.price), discountPercent),
      stock: product.stock,
      isFeatured: product.isFeatured,
      isOnSale: product.isOnSale,
      imageUrl: product.imageUrl,
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
          }
        : null,
    };
  }
}
