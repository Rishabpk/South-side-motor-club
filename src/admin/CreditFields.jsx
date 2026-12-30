import { Button, Field } from "../components/ui";
import { instaName } from "../lib/gallery";

// Turns the boxes into usernames. Throws if one of them isn't an Instagram profile.
export function readCredits(values) {
  const names = values.filter((v) => v.trim()).map((v) => {
    const name = instaName(v);
    if (!name) throw new Error(`“${v}” isn’t an Instagram profile. Paste the profile link or type the @username.`);
    return name;
  });
  return [...new Set(names)];
}

// One box per photographer.
export default function CreditFields({ values, onChange }) {
  return (
    <div className="grid gap-3">
      {values.map((v, i) => (
        <div key={i} className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Field
              label={`Photographer ${i + 1} (Instagram link or @username)`} value={v} maxLength="200" placeholder="instagram.com/username"
              onChange={(e) => onChange(values.map((x, j) => (j === i ? e.target.value : x)))}
            />
          </div>
          {values.length > 1 && <Button small type="button" aria-label={`Remove photographer ${i + 1}`} onClick={() => onChange(values.filter((_, j) => j !== i))}>×</Button>}
        </div>
      ))}
      <div><Button small type="button" onClick={() => onChange([...values, ""])}>＋ Add another photographer</Button></div>
    </div>
  );
}
