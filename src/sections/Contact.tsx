import { useState } from 'react';
import { person } from '../content';
import { useLang } from '../lang';
import { Doc, GitHub } from '../ui/icons';

export function Contact() {
  const { contact } = useLang().t;
  const [note, setNote] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setNote(contact.copied);
    } catch {
      setNote(contact.blocked);
    }
    setTimeout(() => setNote(''), 3500);
  };
  return (
    <footer id="contact" className="contact">
      <div className="wrap pt-24 pb-10 sm:pt-32">
        <h2 className="h-xl max-w-[16ch]">{contact.heading}</h2>
        <p className="mt-5 max-w-[50ch] text-lg opacity-85">{contact.text}</p>
        <a className="contact-mail" href={`mailto:${person.email}`}>{person.email}</a>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-solid" onClick={copy}>{contact.copy}</button>
          <a className="btn btn-line" href={person.cv} download="Wafa-Sghairi-CV.pdf"><Doc />{contact.download}</a>
          <a className="btn btn-line" href={person.github} target="_blank" rel="noreferrer"><GitHub />GitHub</a>
        </div>
        <p role="status" className="mt-4 min-h-6">{note}</p>
        <p className="mt-16 font-display tracking-[0.06em]">WAFA SGHAIRI</p>
      </div>
    </footer>
  );
}
