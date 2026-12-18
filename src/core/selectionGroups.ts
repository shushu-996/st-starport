export function groupParagraphs(paragraphs: string[], selection: number[], merge: boolean) {
  const groups: {id:string; first:number; last:number; text:string; anchorText:string}[] = [];
  for (const i of [...selection].sort((a,b) => a-b)) {
    const previous = groups.at(-1);
    const text = paragraphs[i];
    if (merge && previous && previous.last + 1 === i) {
      previous.text += '\n\n' + text;
      previous.last = i;
      previous.anchorText = text;
    } else groups.push({ id: 'para_' + i, first:i, last:i, text, anchorText:text });
  }
  return groups;
}
