import { cn } from "@/lib/format";

export function VegMark({
  isVeg,
  className,
}: {
  isVeg: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-3.5 shrink-0 place-items-center rounded-[3px] border-[1.5px]",
        isVeg ? "border-leaf" : "border-tomato",
        className,
      )}
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isVeg ? "bg-leaf" : "bg-tomato",
        )}
      />
      <span className="sr-only">{isVeg ? "Vegetarian" : "Non-vegetarian"}</span>
    </span>
  );
}
