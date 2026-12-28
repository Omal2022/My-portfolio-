'use client';

import { useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { site } from '@/lib/site';

// The site is a static export with no server, so the form hands the message
// to the visitor's own email app or WhatsApp instead of posting it anywhere.
export function ContactForm() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    if (via === 'whatsapp') {
      const text = encodeURIComponent(`Hi Chika, I'm ${name}. ${message}`);
      window.open(`https://wa.me/${site.whatsapp}?text=${text}`, '_blank', 'noopener');
    } else {
      const subject = encodeURIComponent(`Message from ${name}`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${encodeURIComponent(message)}`;
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Your name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            required
            className="h-12 text-base"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea
            id="message"
            required
            className="min-h-[9rem] text-base"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-describedby="message-help"
          />
        </Field>
        <div className="rounded-lg border bg-background p-4 font-mono text-[0.8125rem] leading-6">
          <p className="text-signal">POST /chika/inbox</p>
          <pre className="whitespace-pre-wrap break-words" aria-hidden>
            {JSON.stringify({ name, message }, null, 2)}
          </pre>
          <p id="message-help" className="mt-2 font-sans text-sm text-muted-foreground">
            Opens in your email app or WhatsApp, ready for you to send.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" value="email" size="lg">
            <Mail className="mr-2 h-4 w-4" aria-hidden />
            Write an email
          </Button>
          <Button type="submit" value="whatsapp" size="lg" variant="outline">
            <MessageCircle className="mr-2 h-4 w-4" aria-hidden />
            Open WhatsApp
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
