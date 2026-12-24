import { CopyButton } from '@nkzw/design';
import Stack from '@nkzw/stack';

// A command only needs the executable highlighted. Keep the full shell grammar off the page.
export default function Command({ text }: { text: string }) {
  const split = text.indexOf(' ');
  return (
    <Stack alignCenter between className="command" dir="ltr">
      <code>
        <strong>{text.slice(0, split)}</strong>
        {text.slice(split)}
      </code>
      <CopyButton iconOnly text={text} variant="quiet" />
    </Stack>
  );
}
