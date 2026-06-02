export async function shareOrCopy(opts: {
  title?: string;
  text?: string;
  url?: string;
  file?: { blob: Blob; name: string; mime: string };
  fallbackText?: string;
}): Promise<{ method: 'share' | 'clipboard-text' | 'clipboard-image' | 'none' }> {
  const nav = navigator;
  const data: ShareData = {};
  if (opts.title) data.title = opts.title;
  if (opts.text) data.text = opts.text;
  if (opts.url) data.url = opts.url;
  if (opts.file) {
    const file = new File([opts.file.blob], opts.file.name, { type: opts.file.mime });
    const files: File[] = [file];
    if (typeof nav.canShare === 'function' && nav.canShare({ files })) {
      (data as ShareData & { files?: File[] }).files = files;
    } else if (opts.url) {
      data.url = opts.url;
    } else {
      data.text = (data.text ?? '') + '\n' + (opts.fallbackText ?? '');
    }
  }

  if (typeof nav.share === 'function' && (!data.files || (typeof nav.canShare === 'function' && nav.canShare({ files: (data as ShareData & { files?: File[] }).files! })))) {
    try {
      await nav.share(data);
      return { method: 'share' };
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return { method: 'none' };
    }
  }

  if (opts.file && (await canClipboardImage())) {
    await writeImageToClipboard(opts.file.blob);
    return { method: 'clipboard-image' };
  }

  if (opts.fallbackText && (await canClipboardText())) {
    await navigator.clipboard.writeText(opts.fallbackText);
    return { method: 'clipboard-text' };
  }

  return { method: 'none' };
}

export async function canClipboardImage(): Promise<boolean> {
  if (typeof ClipboardItem === 'undefined') return false;
  if (!navigator.clipboard?.write) return false;
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': new Blob([new Uint8Array(0)], { type: 'image/png' }) })
    ]);
    return true;
  } catch {
    return false;
  }
}

export async function canClipboardText(): Promise<boolean> {
  return !!navigator.clipboard?.writeText;
}

export async function writeImageToClipboard(blob: Blob) {
  await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]);
}

export async function writeTextToClipboard(text: string) {
  await navigator.clipboard.writeText(text);
}
