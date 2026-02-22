import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  return (
    <div className="space-y-12 animate-fade-in-up">
      <header>
        <h1 className="text-4xl font-headline font-semibold tracking-display text-foreground/90">
          Settings
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
            Manage your account and preferences.
        </p>
      </header>

      <div className="grid gap-12 md:grid-cols-3">
        <div className="md:col-span-1">
          <h2 className="text-2xl font-semibold font-headline text-foreground/80">Profile</h2>
          <p className="text-muted-foreground mt-1">Update your personal information.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" defaultValue="AI Student" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" defaultValue="student@medhamind.com" />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
      </div>

      <Separator className="bg-glass-border" />
      
      <div className="grid gap-12 md:grid-cols-3">
        <div className="md:col-span-1">
          <h2 className="text-2xl font-semibold font-headline text-foreground/80">Notifications</h2>
          <p className="text-muted-foreground mt-1">Choose how you want to be notified.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">Notification Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="email-notifications" className="flex flex-col space-y-1">
                            <span>Email Notifications</span>
                            <span className="font-normal leading-snug text-muted-foreground">
                                Receive emails about your learning progress.
                            </span>
                        </Label>
                        <Switch id="email-notifications" />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="push-notifications" className="flex flex-col space-y-1">
                            <span>Push Notifications</span>
                            <span className="font-normal leading-snug text-muted-foreground">
                                Get push notifications on your devices.
                            </span>
                        </Label>
                        <Switch id="push-notifications" disabled />
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
