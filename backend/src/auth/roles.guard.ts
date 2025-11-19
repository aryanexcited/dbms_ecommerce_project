import { Injectable, CanActivate, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { Observable } from 'rxjs';

/** Key used to store role metadata */
export const ROLES_KEY = 'roles';

/** Custom decorator to define required roles on a controller or route handler */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    // 1. Get the required roles set by the @Roles() decorator
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(), // Check handler method
      context.getClass(),   // Check controller class
    ]);

    if (!requiredRoles) {
      return true; // No roles required, access granted
    }
    
    // 2. Get the user object (attached by the JWT strategy)
    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
        return false; // No authenticated user, access denied
    }

    // 3. Check if the user's role is included in the required roles list
    return requiredRoles.includes(user.role);
  }
}