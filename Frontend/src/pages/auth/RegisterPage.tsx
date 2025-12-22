import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Building2, Eye, EyeOff } from 'lucide-react';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  role: z.enum(['customer', 'owner'], {
    required_error: 'Please select a role',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: registerUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError('');
      const { confirmPassword, firstName, lastName, ...rest } = data;
      const userData = {
        ...rest,
        name: `${firstName} ${lastName}`,
      };
      await registerUser(userData);
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-900">
      {/* Left Side - Himalayan Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-slate-900 text-white order-2">
        <div className="absolute inset-0 z-0">
           <img 
            src="https://images.unsplash.com/photo-1540206395-688085723adb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
            alt="Himalayan Mountains" 
            className="w-full h-full object-cover opacity-90 animate-scale-in"
            style={{ animationDuration: '25s' }}
           />
           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent mix-blend-multiply" />
        </div>
        
        <div className="relative z-10 p-12 flex flex-col justify-between h-full">
           <div className="animate-slide-up flex flex-col justify-end h-full">
              <h2 className="text-4xl font-display font-bold mb-4 leading-tight text-white drop-shadow-lg text-right">
                 Begin Your Journey to the Top of the World
              </h2>
              <p className="text-lg text-slate-100 max-w-md leading-relaxed ml-auto text-right drop-shadow-md">
                 Create your free account today and start discovering the most breathtaking stays across the Himalayas.
              </p>
           </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:px-6 lg:px-8 relative overflow-y-auto">
        <div className="w-full max-w-xl space-y-8 animate-fade-in py-8">
          
          <div className="text-center lg:text-left">
            <h2 className="mt-6 text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
               Create your account
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Join thousands of travelers exploring Nepal
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm font-medium animate-shake">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input
                label="First name"
                placeholder="First name"
                {...register('firstName')}
                error={errors.firstName?.message}
                className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
              />
              <Input
                label="Last name"
                placeholder="Last name"
                {...register('lastName')}
                error={errors.lastName?.message}
                className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
              />
            </div>

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              error={errors.email?.message}
              className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
            />

            <Input
              label="Phone number (optional)"
              type="tel"
              placeholder="+977"
              {...register('phone')}
              error={errors.phone?.message}
              className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
            />

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 ml-1">
                I want to:
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="relative">
                  <input
                    type="radio"
                    value="customer"
                    {...register('role')}
                    className="sr-only peer"
                  />
                  <div className={`p-4 border-2 rounded-2xl cursor-pointer transition-all h-full flex flex-col items-center justify-center text-center
                    ${selectedRole === 'customer'
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}>
                    <div className={`text-base font-bold mb-1 ${selectedRole === 'customer' ? 'text-primary-700 dark:text-primary-400' : 'text-slate-900 dark:text-gray-100'}`}>Guest</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Book amazing stays</div>
                  </div>
                </label>
                <label className="relative">
                  <input
                    type="radio"
                    value="owner"
                    {...register('role')}
                    className="sr-only peer"
                  />
                  <div className={`p-4 border-2 rounded-2xl cursor-pointer transition-all h-full flex flex-col items-center justify-center text-center
                     ${selectedRole === 'owner' 
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/20' 
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}>
                    <div className={`text-base font-bold mb-1 ${selectedRole === 'owner' ? 'text-primary-700 dark:text-primary-400' : 'text-slate-900 dark:text-gray-100'}`}>Hotel Owner</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">List your property</div>
                  </div>
                </label>
              </div>
              {errors.role && (
                <p className="mt-2 text-sm text-red-600 ml-1">{errors.role.message}</p>
              )}
            </div>

            <div className="space-y-4">
                 <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a password"
                      {...register('password')}
                      error={errors.password?.message}
                      className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      }
                    />
                  </div>
                  
                  <div className="relative">
                    <Input
                      label="Confirm Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      {...register('confirmPassword')}
                      error={errors.confirmPassword?.message}
                      className="h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary-500 focus:ring-primary-500/20"
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      }
                    />
                  </div>
            </div>

            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                I agree to the{' '}
                <Link to="/terms" className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300">
                  Privacy Policy
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-bold shadow-lg shadow-primary-500/30 hover:scale-[1.01] transition-all"
              loading={isLoading}
              disabled={isLoading}
            >
              Create account
            </Button>

            <p className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
