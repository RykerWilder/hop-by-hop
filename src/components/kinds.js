// The colour of an envelope tells what kind of message it is.
// Class names are written in full so that Tailwind can find them.
export const kinds = {
  req: { label: 'Request or alert', bg: 'bg-req', text: 'text-req', border: 'border-req', stroke: 'stroke-req' },
  res: { label: 'Response or command', bg: 'bg-res', text: 'text-res', border: 'border-res', stroke: 'stroke-res' },
  bcast: { label: 'Broadcast', bg: 'bg-bcast', text: 'text-bcast', border: 'border-bcast', stroke: 'stroke-bcast' },
  data: { label: 'Data', bg: 'bg-data', text: 'text-data', border: 'border-data', stroke: 'stroke-data' },
  block: { label: 'Blocked', bg: 'bg-block', text: 'text-block', border: 'border-block', stroke: 'stroke-block' },
}

export const tones = {
  yes: 'border-res text-res',
  no: 'border-block text-block',
  info: 'border-bcast text-bcast',
}
