import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    try {
      const user = await this.usersService.findByEmail(email);
      
      if (!user) {
        return null;
      }
    
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (isPasswordValid) {
        // Use spread operator directly on user object if toObject() is not available
        const { password, ...result } = user as any;
        return result;
      }
      
      return null;
    } catch (error) {
      // If user not found, return null
      return null;
    }
  }

  async login(user: any) {
    // Handle Mongoose document structure
    let userId;
    if (user._doc && user._doc._id) {
      userId = user._doc._id;
    } else if (user._id) {
      userId = user._id;
    } else if (user.id) {
      userId = user.id;
    } else {
      throw new Error('User ID not found');
    }
    
    // Convert ObjectId to string if needed
    const userIdString = userId.toString();
    
    // Extract user data properly
    const userData = user._doc || user;
    
    const payload = { 
      username: userData.username, 
      sub: userIdString,
      role: userData.role 
    };
    
    return {
      token: this.jwtService.sign(payload),
      user: {
        id: userIdString,
        username: userData.username,
        email: userData.email,
        role: userData.role,
        profile: userData.profile
      }
    };
  }

  async register(createUserDto: any) {
    const user = await this.usersService.create(createUserDto);
    // Use spread operator directly on user object if toObject() is not available
    const { password, ...result } = user as any;
    
    const userDoc = (user as any).toObject ? (user as any).toObject() : user;
    const userId = userDoc._id || userDoc.id;
    
    // Convert ObjectId to string if needed
    const userIdString = userId.toString();
    console.log('Register - User ID type:', typeof userId, 'Value:', userId);
    console.log('Register - User ID string:', userIdString);
    
    const payload = { 
      username: user.username, 
      sub: userIdString,
      role: user.role 
    };
    
    return {
      token: this.jwtService.sign(payload),
      user: {
        id: userIdString,
        username: user.username,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    };
  }

  async updateProfile(userId: string, updateData: any) {
    const updatedUser = await this.usersService.update(userId, updateData);
    const { password, ...result } = updatedUser as any;
    return result;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.usersService.findOne(userId);
    
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.update(userId, { password: hashedNewPassword });
    
    return { message: 'Password updated successfully' };
  }
}
