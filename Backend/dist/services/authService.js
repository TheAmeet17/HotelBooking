"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentUserService = exports.logoutUserService = exports.loginUserService = exports.registerUserService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jwt_1 = require("../utils/jwt");
const prisma_1 = __importDefault(require("../connect/prisma"));
const registerUserService = async ({ name, email, password, role, phone }) => {
    if (!name || !email || !password) {
        throw new Error('Name, email, and password are required');
    }
    // Check if user already exists
    const existingUser = await prisma_1.default.user.findUnique({
        where: { email }
    });
    if (existingUser) {
        throw new Error('User with this email already exists');
    }
    const hashedPassword = await bcrypt_1.default.hash(password, 12);
    // Check if this is the first user (make admin)
    const userCount = await prisma_1.default.user.count();
    let finalRole = role || 'customer';
    let isApproved = true; // Auto-approve all users for easy testing
    if (userCount === 0) {
        finalRole = 'admin';
        isApproved = true;
    }
    else if (role === 'owner') {
        finalRole = 'owner';
        // Auto-approve owners for development/testing
        // In production, set this to false and require admin approval
        isApproved = false;
    }
    const user = await prisma_1.default.user.create({
        data: {
            username: email.split('@')[0], // Simple username generation
            name,
            email,
            password: hashedPassword,
            role: finalRole,
            is_approved: isApproved,
            phone: phone || null
        },
        select: {
            user_id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            is_approved: true,
            phone: true,
            created_at: true
        }
    });
    // Generate token for the user
    const token = user.is_approved
        ? (0, jwt_1.createAccessToken)(user.user_id, user.email, user.role)
        : '';
    const refreshToken = user.is_approved
        ? (0, jwt_1.createAccessToken)(user.user_id, user.email, user.role) // Using same function for now
        : '';
    // If registering as owner, create owner record
    if (finalRole === 'owner') {
        // Check if owner record already exists (by matching name and contact)
        const existingOwner = await prisma_1.default.owner.findFirst({
            where: {
                name: user.name,
                contact: user.phone || user.email
            }
        });
        if (!existingOwner) {
            await prisma_1.default.owner.create({
                data: {
                    name: user.name,
                    contact: user.phone || user.email, // Use email if no phone
                    payout_method: 'khalti' // Default payout method
                }
            });
        }
    }
    return {
        message: 'User registered successfully',
        user: {
            id: user.user_id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            isApproved: user.is_approved,
            phone: user.phone,
            createdAt: user.created_at
        },
        token,
        refreshToken,
        notification: userCount === 0
            ? `Welcome ${name}! You are the first user and have been automatically approved as an administrator.`
            : finalRole === 'owner'
                ? `Welcome ${name}! Your owner account has been created and is awaiting admin approval.`
                : `Welcome ${name}! Your account has been created successfully.`
    };
};
exports.registerUserService = registerUserService;
const loginUserService = async ({ email, password }) => {
    if (!email || !password) {
        throw new Error('Email and password are required');
    }
    const user = await prisma_1.default.user.findUnique({
        where: { email },
        include: {
            bookings: true,
            reviews: true
        }
    });
    if (!user) {
        throw new Error('Invalid email or password');
    }
    if (!user.is_approved) {
        throw new Error('Your account is pending approval. Please contact administrator.');
    }
    // Support both hashed passwords (normal users) and a pre-seeded admin user
    // whose password may have been inserted in plain text directly in the DB.
    let isPasswordValid;
    if (user.role === 'admin' && !user.password.startsWith('$2')) {
        // Admin with non-bcrypt password stored directly in DB
        isPasswordValid = password === user.password;
    }
    else {
        // Normal flow: bcrypt-hashed password
        isPasswordValid = await bcrypt_1.default.compare(password, user.password);
    }
    if (!isPasswordValid) {
        throw new Error('Invalid email or password');
    }
    const token = (0, jwt_1.createAccessToken)(user.user_id, user.email, user.role);
    const refreshToken = (0, jwt_1.createAccessToken)(user.user_id, user.email, user.role); // Using same function for now
    return {
        message: 'Login successful',
        user: {
            id: user.user_id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            isApproved: user.is_approved,
            createdAt: user.created_at
        },
        token,
        refreshToken,
        stats: {
            totalBookings: user.bookings.length,
            totalReviews: user.reviews.length
        }
    };
};
exports.loginUserService = loginUserService;
const logoutUserService = () => {
    return {
        message: 'Logout successful',
        timestamp: new Date().toISOString()
    };
};
exports.logoutUserService = logoutUserService;
const getCurrentUserService = async (userId) => {
    const user = await prisma_1.default.user.findUnique({
        where: { user_id: userId },
        select: {
            user_id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            is_approved: true,
            phone: true,
            created_at: true,
            bookings: {
                select: {
                    booking_id: true,
                    start_date: true,
                    end_date: true,
                    payment_status: true,
                    total_amount: true
                },
                orderBy: { created_at: 'desc' },
                take: 5
            }
        }
    });
    if (!user) {
        throw new Error('User not found');
    }
    return {
        user: {
            id: user.user_id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            isApproved: user.is_approved,
            phone: user.phone,
            createdAt: user.created_at
        },
        recentBookings: user.bookings
    };
};
exports.getCurrentUserService = getCurrentUserService;
