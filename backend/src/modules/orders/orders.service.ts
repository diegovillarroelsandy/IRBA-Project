import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';

import { CreateOrderDto } from './dto/create-order.dto';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { ProductColor } from 'src/modules/products/entities/product-color.entity';
import { ProductConfiguration } from 'src/modules/products/entities/product-configuration.entity';
import { Product } from 'src/modules/products/entities/product.entity';
import { Customer } from 'src/modules/customers/entity/customer.entity';
import {
  applyDiscount,
  getDiscountPercent,
} from 'src/modules/products/pricing.util';

import {
  StockMovement,
  MovementType,
} from 'src/modules/stock/entities/stock-movement.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Customer)
    private customerRepo: Repository<Customer>,

    @InjectRepository(StockMovement)
    private movementRepo: Repository<StockMovement>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateOrderDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const customer = await queryRunner.manager.findOne(Customer, {
        where: { id: dto.customerId },
      });

      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      const order = await this.createOrderWithManager(
        queryRunner.manager,
        customer,
        dto.items,
      );

      await queryRunner.commitTransaction();
      return order;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async checkout(dto: CreateCheckoutDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Reutiliza el cliente si ya compró antes con el mismo teléfono,
      // en lugar de crear un registro duplicado en cada pedido.
      const phone = dto.customer.phone.trim();

      let customer = await queryRunner.manager.findOne(Customer, {
        where: { phone },
      });

      if (customer) {
        customer.name = dto.customer.name.trim();
        if (dto.customer.email) customer.email = dto.customer.email.trim();
        if (dto.customer.address) {
          customer.address = dto.customer.address.trim();
        }
      } else {
        customer = queryRunner.manager.create(Customer, {
          ...dto.customer,
          name: dto.customer.name.trim(),
          phone,
        });
      }

      const savedCustomer = await queryRunner.manager.save(customer);

      const order = await this.createOrderWithManager(
        queryRunner.manager,
        savedCustomer,
        dto.items,
      );

      await queryRunner.commitTransaction();

      return {
        orderId: order.id,
        total: Number(order.total),
        status: order.status,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private async createOrderWithManager(
    manager: EntityManager,
    customer: Customer,
    items: CreateOrderItemDto[],
  ) {
    // Sin `items` aquí: si el pedido se guarda con un arreglo de items
    // (aunque sea vacío), el cascade de TypeORM desvincula los items reales.
    const order = manager.create(Order, {
      customer,
      total: 0,
    });

    const savedOrder = await manager.save(order);

    let total = 0;

    for (const item of items) {
      const product = await manager.findOne(Product, {
        where: { id: item.productId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(`Not enough stock for ${product.name}`);
      }

      let color: ProductColor | null = null;
      let configuration: ProductConfiguration | null = null;

      let unitPrice = Number(product.price);
      let colorName: string | null = null;

      let configurationSnapshot: { option: string; value: string }[] | null =
        null;

      if (item.colorId != null) {
        color = await manager.findOne(ProductColor, {
          where: {
            id: item.colorId,
            product: { id: product.id },
          },
          relations: ['product'],
        });

        if (!color) {
          throw new BadRequestException(
            `Color ${item.colorId} does not belong to product ${product.name}`,
          );
        }

        colorName = color.name;
      }

      if (item.configurationId != null) {
        configuration = await manager.findOne(ProductConfiguration, {
          where: {
            id: item.configurationId,
            product: { id: product.id },
          },
          relations: [
            'product',
            'options',
            'options.option',
            'options.optionValue',
          ],
        });

        if (!configuration) {
          throw new BadRequestException(
            `Configuration ${item.configurationId} does not belong to product ${product.name}`,
          );
        }

        if (!configuration.isActive) {
          throw new BadRequestException(
            `Configuration ${item.configurationId} is not active`,
          );
        }

        unitPrice = Number(configuration.price);

        configurationSnapshot = configuration.options.map(
          (configurationOption) => ({
            option: configurationOption.option.name,
            value: configurationOption.optionValue.value,
          }),
        );
      }

      // El precio cobrado incluye el descuento vigente del producto.
      unitPrice = applyDiscount(unitPrice, getDiscountPercent(product));

      const subtotal = Math.round(unitPrice * item.quantity * 100) / 100;
      total = Math.round((total + subtotal) * 100) / 100;

      product.stock -= item.quantity;
      await manager.save(product);

      const movement = manager.create(StockMovement, {
        product,
        type: MovementType.OUT,
        quantity: item.quantity,
        reason: `Order #${savedOrder.id}`,
      });

      await manager.save(movement);

      const orderItem = manager.create(OrderItem, {
        order: savedOrder,
        product,
        color,
        configuration,
        productName: product.name,
        colorName,
        configurationSnapshot,
        quantity: item.quantity,
        unitPrice,
        subtotal,
      });

      await manager.save(orderItem);
    }

    // Se actualiza solo el total (no se vuelve a guardar la entidad
    // completa, para no tocar la relación con los items).
    await manager.update(Order, savedOrder.id, { total });

    return manager.findOneOrFail(Order, {
      where: { id: savedOrder.id },
      relations: ['items'],
    });
  }

  countPending() {
    return this.orderRepo
      .count({ where: { status: OrderStatus.PENDING } })
      .then((pending) => ({ pending }));
  }

  async findAll() {
    return this.orderRepo.find({
      relations: ['customer', 'items', 'items.product'],
      order: {
        createdAt: 'DESC',
      },
    });
  }
  async findPublicSummary(id: number) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['items'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      id: order.id,
      status: order.status,
      total: Number(order.total),
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        colorName: item.colorName ?? null,
        configurationSnapshot: item.configurationSnapshot ?? [],
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
    };
  }

  private async getOrderWithItems(id: number): Promise<Order> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['items', 'items.product', 'customer'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async complete(id: number) {
    const order = await this.getOrderWithItems(id);

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only pending orders can be completed');
    }

    order.status = OrderStatus.COMPLETED;

    return this.orderRepo.save(order);
  }

  async cancel(id: number) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();

    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id },
        relations: ['items', 'items.product'],
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException('Only pending orders can be cancelled');
      }

      for (const item of order.items) {
        item.product.stock += item.quantity;

        await queryRunner.manager.save(item.product);

        const movement = queryRunner.manager.create(StockMovement, {
          product: item.product,
          type: MovementType.IN,
          quantity: item.quantity,
          reason: `Cancelled Order #${order.id}`,
        });

        await queryRunner.manager.save(movement);
      }

      order.status = OrderStatus.CANCELLED;

      const updatedOrder = await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();

      return updatedOrder;
    } catch (error) {
      await queryRunner.rollbackTransaction();

      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
