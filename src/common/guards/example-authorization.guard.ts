import { CanActivate, Injectable } from '@nestjs/common';

@Injectable()
export class ExampleAuthorizationGuard implements CanActivate {
  canActivate(): boolean {
    return true;
  }
}
