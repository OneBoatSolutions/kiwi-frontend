"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner"
export default function AuthPage() {
    
    const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/user/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(loginData),
        }
      );

      const data = await res.json();
    
      
      if (!res.ok) throw new Error(data.message || "Login failed");
 
      console.log("Login success:", data);
      localStorage.setItem("token",data.token)
    //   toast.success(data.message, { position: "top-center" })
      // TODO: redirect / store token / context
      toast.success("Access granted 🔓✨", {
  description: "Welcome back to KiwiChat 🧃⚡",
});

    } catch (err: any) {
        console.log(err)
      setError(err.message);
    //   toast.error(err.message, { position: "top-center" })
   toast.error("ACCESS DENIED", {
  description: "Firewall said nahhhh 💀🔥"
})

    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        "http://localhost:8000/api/v1/user/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(signupData),
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Signup failed");

      console.log("Signup success:", data);
      // Toast for the sign-up 
        toast.success("Account created 🚀🧠", {
  description: "You’re officially in the beta 👀🔥",
});

      // TODO: auto-login or switch to login tab
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      {/* Retro Grid Background */}
      <div className="retro-grid" />

      <Card className="w-full max-w-md bg-black/60 border-white/10 backdrop-blur-xl shadow-[0_0_40px_rgba(212,255,53,0.15)]">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tighter text-[var(--kiwi)] uppercase">
            KiwiChat Terminal
          </CardTitle>
          <CardDescription className="font-mono text-[var(--blue)]">
            Establish Secure Connection // V.2.0.6
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 mb-6">
              <TabsTrigger value="login" className="data-[state=active]:bg-[var(--kiwi)] data-[state=active]:text-black text-white hover:text-white">
                Login
              </TabsTrigger>
              <TabsTrigger value="signup" className="data-[state=active]:bg-[var(--pink)] data-[state=active]:text-black text-white hover:text-white">
                Join Beta
              </TabsTrigger>
            </TabsList>

            {/* Login Flow */}
            <TabsContent value="login" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[var(--blue)] font-mono text-xs uppercase">Email Pointer</Label>
                <Input id="email" type="email" placeholder="user@kiwichat.ai" className="bg-black/40  text-white border-white/10 focus:border-[var(--kiwi)]" 
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pass" className="text-[var(--blue)] font-mono text-xs uppercase">Access Key</Label>
                <Input id="pass" type="password" placeholder="••••••••" className="bg-black/40 text-white border-white/10 focus:border-[var(--kiwi)] text-white
                    "
                     value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    />
              </div>
              
                         <Button
                  type="submit"
                  disabled={loading}
                  onClick={handleLogin}
                  className="w-full bg-[var(--kiwi)] text-black hover:bg-white transition-all font-bold"
                >
                  {loading ? "AUTHENTICATING..." : "INITIALIZE SESSION"}
                </Button>
              
            </TabsContent>

            {/* Signup Flow */}
            <TabsContent value="signup" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[var(--pink)] font-mono text-xs uppercase">Handle</Label>
                <Input id="name" placeholder="Rizzler_99" className="bg-black/40 border-white/10 text-white focus:border-[var(--pink)]"    value={signupData.name}
                    onChange={(e) =>
                      setSignupData({ ...signupData, name: e.target.value })
                    }/>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-email" className="text-[var(--pink)] font-mono text-xs uppercase">Email</Label>
                <Input id="new-email"  placeholder="user@kiwichat.ai" className="bg-black/40 border-white/10 text-white focus:border-[var(--pink)]"   type="email"
                    value={signupData.email}
                    onChange={(e) =>
                      setSignupData({ ...signupData, email: e.target.value })
                    }  />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-pass" className="text-[var(--pink)] font-mono text-xs uppercase">Secret Key</Label>
                <Input id="new-pass" type="password" placeholder="••••••••" className="bg-black/40 text-white border-white/10 focus:border-[var(--pink)] text-white"   
                    value={signupData.password}
                    onChange={(e) =>
                      setSignupData({ ...signupData, password: e.target.value })
                    } />
              </div>
              <Button  
                  disabled={loading} className="w-full bg-[var(--pink)] text-black hover:bg-white transition-all font-bold"
                  onClick={handleSignup}
                  >
                {loading ? "ENROLLING..." : "ENROLL IN BETA"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <div className="flex items-center w-full gap-2">
            <div className="h-[1px] w-full bg-white/10"></div>
            <span className="text-[10px] text-gray-500 font-mono uppercase whitespace-nowrap">External Auth</span>
            <div className="h-[1px] w-full bg-white/10"></div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" className="border-white/10 hover:bg-[var(--blue)] hover:text-black transition-all text-white">
              Discord
            </Button>
            <Button variant="outline" className="border-white/10 hover:bg-[var(--blue)] hover:text-black transition-all text-white">
              Google
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}