import React from 'react';
import { MediaLibrary } from '../MediaPicker';
import { PageHeader } from '../ui';

export default function Media() {
  return (
    <>
      <PageHeader title="Media library" text="Images and PDFs used on the website. Add alt text so images are accessible and understood by search engines." />
      <div className="rounded-xl border border-slate-200 bg-white p-5"><MediaLibrary /></div>
    </>
  );
}
