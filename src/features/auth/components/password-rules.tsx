import { cn } from "@/lib/utils";

export type PasswordRule = {
  label: string;
  isMet: boolean;
};

type PasswordRulesProps = {
  rules: PasswordRule[];
};

// The password rules that can be checked while typing.
// Each one turns green as soon as the password meets it.
export function PasswordRules({ rules }: PasswordRulesProps) {
  return (
    <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
      {rules.map((rule) => (
        <li
          key={rule.label}
          className={cn(
            "flex items-center gap-2",
            rule.isMet ? "text-success" : "text-muted-foreground",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full border",
              rule.isMet ? "border-success bg-success" : "border-border",
            )}
          />
          {rule.label}
          <span className="sr-only">{rule.isMet ? "(met)" : "(not met)"}</span>
        </li>
      ))}
    </ul>
  );
}
