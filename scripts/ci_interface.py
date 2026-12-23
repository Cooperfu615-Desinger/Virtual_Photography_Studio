"""Fail-closed classification for committed interface-only changes.

Interface means rendering, styles, display text and pictures. Selection rules,
prompt text, catalog data, workflows and dependencies are never listed, so a
mixed or unknown change always takes the complete route. The few listed tests
belong to the picture catalog and are executed by this route.
See Docs/specs/ci-interface-v1.md.
"""
import json
from pathlib import PurePosixPath
import re

POLICY = 'scripts/lib/ciInterfacePolicy.json'
ROOTS = ('webapp/src/components/', 'webapp/src/features/', 'webapp/src/styles/', 'webapp/public/')
EXTENSIONS = {'.jsx', '.css', '.webp', '.avif', '.jpeg', '.jpg', '.png'}
# These describe behavior even though they live beside the interface.
FORBIDDEN = re.compile(r'(?:/lib/|/engine|database|legacyMappings|page1Schema|usePromptWorkspace|cardCodec|/main\.jsx$|package(?:-lock)?\.json$|/workflows/|^functions/|^knowledge_base/)')


class InterfaceIneligible(ValueError):
    pass


def load_policy(repo, ref):
    policy = json.loads(repo.read(ref, POLICY))
    files, trees = policy.get('files'), policy.get('trees')
    if policy.get('version') != 1 or not isinstance(files, list) or not isinstance(trees, list) or not files or not trees:
        raise InterfaceIneligible('Invalid interface policy')
    if len(files) != len(set(files)) or any(unsafe(path) for path in files):
        raise InterfaceIneligible('Unsafe interface policy file')
    for tree in trees:
        if tree.get('root') not in ROOTS or not tree.get('extensions') or not set(tree['extensions']) <= EXTENSIONS:
            raise InterfaceIneligible('Unsafe interface policy tree')
    return policy


def unsafe(path):
    return (not isinstance(path, str) or path.startswith('/') or '..' in PurePosixPath(path).parts or
            FORBIDDEN.search(path) is not None)


def interface_path(path, policy):
    if unsafe(path):
        return False
    return path in policy['files'] or any(
        path.startswith(tree['root']) and PurePosixPath(path).suffix in tree['extensions'] for tree in policy['trees'])


def regular(item):
    return item is not None and item[:2] == ('100644', 'blob')


def classify(repo, base, head, documents):
    """Return changed interface paths, or raise when anything else changed."""
    # The base revision decides, so one push cannot widen its own route.
    policy = load_policy(repo, base)
    if policy != load_policy(repo, head):
        raise InterfaceIneligible('Interface policy changed')
    accepted = []
    for change in repo.changes(base, head):
        path = change['path']
        picture = path.startswith('webapp/public/')
        # Unused pictures may be removed. Every other deletion, mode change or
        # symbolic link needs the complete route.
        if not regular(change['after']) and not (picture and change['after'] is None):
            raise InterfaceIneligible('Unsupported file change: ' + path)
        if change['before'] is not None and not regular(change['before']):
            raise InterfaceIneligible('Unsupported previous file: ' + path)
        if interface_path(path, policy):
            accepted.append(path)
        elif path not in documents or change['after'] is None:
            raise InterfaceIneligible('Not an interface file: ' + path)
    if not accepted:
        raise InterfaceIneligible('No interface change')
    return accepted
