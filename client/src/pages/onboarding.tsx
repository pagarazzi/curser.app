import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Sparkles } from "lucide-react";

const ritualRequestSchema = z.object({
  title: z.string().min(1, "Please select a ritual type"),
  description: z.string().min(10, "Please provide more details about your situation"),
  experienceLevel: z.string().min(1, "Please select your experience level"),
  urgency: z.string().default("normal"),
  budget: z.number().min(50, "Minimum budget is $50").max(5000, "Maximum budget is $5000"),
});

type RitualRequestForm = z.infer<typeof ritualRequestSchema>;

const ritualTypes = [
  { value: "protection", label: "Protection Ritual", emoji: "🕯️" },
  { value: "love", label: "Love Working", emoji: "💜" },
  { value: "prosperity", label: "Prosperity Spell", emoji: "💰" },
  { value: "divination", label: "Divination", emoji: "🔮" },
  { value: "healing", label: "Healing Work", emoji: "🌿" },
  { value: "cleansing", label: "Cleansing Ritual", emoji: "✨" },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<RitualRequestForm>({
    resolver: zodResolver(ritualRequestSchema),
    defaultValues: {
      title: "",
      description: "",
      experienceLevel: "",
      urgency: "normal",
      budget: 100,
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: async (data: RitualRequestForm) => {
      return await apiRequest("POST", "/api/ritual-requests", data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your ritual request has been created. Let's find your perfect match!",
      });
      setLocation("/matches");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RitualRequestForm) => {
    createRequestMutation.mutate(data);
  };

  const progressSteps = ["Ritual Type", "Details", "Experience", "Complete"];

  return (
    <AppShell>
      <div className="max-w-md mx-auto p-4 space-y-6 pb-24">
        {/* Welcome Header */}
        <div className="text-center space-y-4 pt-8">
          <div className="constellation-bg h-32 w-32 mx-auto rounded-full flex items-center justify-center">
            <Sparkles className="w-16 h-16 text-primary neon-glow" />
          </div>
          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground">Welcome to Curser.app ✨</h2>
            <p className="text-muted-foreground mt-2">
              Connect with verified ritual practitioners for authentic mystical experiences
            </p>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center space-x-2">
          {progressSteps.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Step 0: Ritual Type Selection */}
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-serif font-semibold mb-4">What brings you here? 🌙</h3>
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="grid grid-cols-2 gap-3">
                            {ritualTypes.map((type) => (
                              <Button
                                key={type.value}
                                type="button"
                                variant={field.value === type.value ? "default" : "outline"}
                                className={`p-4 h-auto text-left hover:bg-muted transition-colors ${
                                  field.value === type.value 
                                    ? "border-2 border-primary bg-primary/10" 
                                    : "border border-border"
                                }`}
                                onClick={() => field.onChange(type.value)}
                                data-testid={`button-ritual-type-${type.value}`}
                              >
                                <div>
                                  <div className="text-2xl mb-2">{type.emoji}</div>
                                  <div className="text-sm font-medium">{type.label}</div>
                                </div>
                              </Button>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setStep(1)}
                  disabled={!form.watch("title")}
                  data-testid="button-next-step"
                >
                  Continue
                </Button>
              </div>
            )}

            {/* Step 1: Description */}
            {step === 1 && (
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tell us more about your situation</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Share what's happening in your life and what you're hoping to achieve..."
                          rows={4}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget (USD)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          placeholder="100"
                          data-testid="input-budget"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep(0)}
                    data-testid="button-back"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={() => setStep(2)}
                    disabled={!form.watch("description") || !form.watch("budget")}
                    data-testid="button-next-step"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Experience Level */}
            {step === 2 && (
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="experienceLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Experience Level</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-experience">
                            <SelectValue placeholder="Select your experience level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="beginner">Complete beginner 🌱</SelectItem>
                          <SelectItem value="some">Some experience 🌿</SelectItem>
                          <SelectItem value="experienced">Experienced practitioner 🌳</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="urgency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Urgency</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-urgency">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Not urgent</SelectItem>
                          <SelectItem value="normal">Normal timing</SelectItem>
                          <SelectItem value="high">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep(1)}
                    data-testid="button-back"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-primary to-accent text-primary-foreground neon-glow"
                    disabled={createRequestMutation.isPending || !form.watch("experienceLevel")}
                    data-testid="button-find-matches"
                  >
                    {createRequestMutation.isPending ? "Creating..." : "Find My Perfect Match ✨"}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </Form>
      </div>
    </AppShell>
  );
}
