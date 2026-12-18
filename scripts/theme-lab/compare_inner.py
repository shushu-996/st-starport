"""Compare the same deep_controls routes, preserving the CSS evidence per group."""
import json
from argparse import ArgumentParser
from collections import defaultdict
from pathlib import Path


def load(directory):
    records = {}
    for path in sorted(directory.glob('*.json')):
        row = json.loads(path.read_text('utf8'))
        if not row.get('scene'):
            continue
        if row['errors'] or row.get('remainingDetails') or not row.get('nodes'):
            raise ValueError(f'Incomplete scene in {path}')
        records[row['scene']] = row
    if not records:
        raise ValueError(f'No scenes under {directory}')
    return records


def independent(row):
    radius, border, fill, shadow = row['probe']
    return not row['tokens'] and bool((radius >= 2 and fill) or border or shadow)


def group(row):
    # The class of an unnamed button comes from its direct container. Ignore
    # status modifiers, but retain the family of generic host-styled buttons.
    tag, first, *rest = row['id'].split('.')
    if not first:
        return row['parent'].split('.')[1]
    if first in ('menu_button', 'stn-btn', 'stm-api-v5-row', 'bb-stack', 'bb-wrap') and rest:
        return rest[0]
    return first


def compare(samples):
    found = defaultdict(list)
    for label, left, right in samples:
        if set(left) != set(right):
            raise ValueError(f'Different routes for {label}: {set(left) ^ set(right)}')
        for scene, previous in sorted(left.items()):
            index = defaultdict(list)
            for row in right[scene]['nodes']:
                index[row['id'], row['parent'], row['on']].append(row)
            for row in previous['nodes']:
                if row['part'] or row['frame'] or row['action'] or not independent(row):
                    continue
                if '::' in row['id'] or row['id'].startswith(('input.', 'img.', 'canvas.', 'svg.')):
                    continue
                matches = index[row['id'], row['parent'], row['on']]
                # Attribute-only edits and vanished elements are not proof of
                # a paint change. Require either a token response or a cleared
                # surface and a known owner in the new version.
                if not matches or any(independent(item) for item in matches):
                    continue
                roles = {m['frame'] or m['part'] or m['action'] or '/'.join(m['tokens']) for m in matches}
                roles.discard('')
                key = group(row)
                if not roles or key in ('', 'stm-color-chip', 'ms-current', 'stm-ft-stage'):
                    continue
                evidence = {
                    'sample': label, 'scene': scene, 'element': row['id'], 'owner': row['parent'],
                    'active': row['on'], 'before': row['probe'], 'after': [m['probe'] for m in matches],
                    'roles': sorted(roles), 'tokens': sorted({t for m in matches for t in m['tokens']}),
                }
                if evidence not in found[key]:
                    found[key].append(evidence)
    return dict(sorted(found.items()))


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--pair', action='append', nargs=3, required=True, metavar=('LABEL','BEFORE','AFTER'))
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    result = compare((name, load(Path(a)), load(Path(b))) for name, a, b in args.pair)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2), 'utf8')
    print(len(result), 'measured style groups')
