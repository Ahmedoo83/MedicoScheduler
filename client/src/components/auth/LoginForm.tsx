import { useState } from 'react';
import type { User } from '@shared/schema';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<User['role']>('resident');
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isSignup) {
        await signUp(email, password, { firstName, lastName, role });
        toast({
          title: 'Account created',
          description: 'Check your email to confirm your account (if required).',
        });
        setIsSignup(false);
      } else {
        await signIn(email, password);
        toast({
          title: 'Welcome back',
          description: 'You have successfully signed in.',
        });
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Authentication failed',
        description: error.message || 'Invalid email or password',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-medium tracking-tight text-center">
            Physician Scheduling
          </CardTitle>
          <CardDescription className="text-center text-sm">
            {isSignup ? 'Create an account to get started' : 'Sign in to access the scheduling system'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {isSignup && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium">
                    First name
                  </Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required={isSignup}
                    disabled={loading}
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium">
                    Last name
                  </Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required={isSignup}
                    disabled={loading}
                    className="h-10"
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@hospital.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                data-testid="input-email"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                data-testid="input-password"
                className="h-10"
              />
            </div>
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="role" className="text-sm font-medium">
                  Role
                </Label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as User['role'])}
                  disabled={loading}
                  className="w-full rounded-md border bg-transparent px-3 py-2"
                >
                  <option value="resident">Resident</option>
                  <option value="attending_physician">Attending Physician</option>
                  <option value="admin_staff">Admin Staff</option>
                  <option value="medical_student">Medical Student</option>
                </select>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <div className="w-full">
              <Button
                type="submit"
                className="w-full mb-2"
                disabled={loading}
                data-testid={isSignup ? 'button-signup' : 'button-signin'}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isSignup ? 'Creating account...' : 'Signing in...'}
                  </>
                ) : (
                  isSignup ? 'Sign Up' : 'Sign In'
                )}
              </Button>

              <Button
                variant="ghost"
                type="button"
                className="w-full"
                onClick={() => setIsSignup((s) => !s)}
                data-testid="button-toggle-signup"
              >
                {isSignup ? 'Have an account? Sign in' : "Don't have an account? Sign up"}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
