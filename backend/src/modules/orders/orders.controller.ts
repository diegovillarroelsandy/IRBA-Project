import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Patch,
  Param,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateCheckoutDto } from './dto/create-checkout.dto';

import { JwtAuthGuard } from 'src/modules/auth/guards/jwt/jwt.guard';
import { RolesGuard } from 'src/modules/auth/guards/roles/roles.guard';
import { Roles } from 'src/modules/auth/decorators/roles.decorator';
import { Role } from 'src/modules/users/enums/role.enum';

// Además de la validación global, este controlador rechaza campos no
// declarados: el checkout es público y no debe aceptar datos inesperados.
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  // Checkout público para compradores de la tienda
  @Post('checkout')
  checkout(@Body() dto: CreateCheckoutDto) {
    return this.service.checkout(dto);
  }

  // Resumen público para la página de confirmación (sin datos del cliente)
  @Get(':id/public')
  findPublic(@Param('id', ParseIntPipe) id: number) {
    return this.service.findPublicSummary(id);
  }

  // Rutas administrativas protegidas
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COLLABORATOR)
  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COLLABORATOR)
  @Get('pending-count')
  countPending() {
    return this.service.countPending();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COLLABORATOR)
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/complete')
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.service.complete(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.service.cancel(id);
  }
}
