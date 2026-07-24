import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-2xl font-black transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 disabled:pointer-events-none disabled:opacity-50 active:translate-y-1 active:shadow-none", {
  variants: {
    variant: {
      primary: "bg-violet-600 px-5 py-3 text-white shadow-[0_5px_0_#4c1d95] hover:bg-violet-500",
      secondary: "bg-amber-300 px-5 py-3 text-stone-900 shadow-[0_5px_0_#d97706] hover:bg-amber-200",
      ghost: "px-4 py-2 text-stone-700 hover:bg-white/70",
      danger: "bg-rose-500 px-5 py-3 text-white shadow-[0_5px_0_#9f1239]"
    },
    size: { default: "min-h-12", sm: "min-h-10 text-sm", icon: "size-12" }
  }, defaultVariants: { variant: "primary", size: "default" }
});

export function Button({ className, variant, size, asChild, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
