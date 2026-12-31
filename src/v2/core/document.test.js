import { describe, expect, it } from 'vitest'
import { addSection, canHide, createDocument, findSection, inviteNames, normalizeDocument, toggleHidden } from './document.js'
import { ADDABLE_TYPES, getFields } from './sectionRegistry.js'
import { FONT_PAIRS } from './fonts.js'
import { MUSIC_LIBRARY } from './music.js'
import { V2_MANIFEST } from '../manifest.js'
import { getPack } from '../templates/registry.js'
import { CHAPEL_OF_GRACE } from '../templates/chapel-of-grace/pack.js'

describe('text fitting marker', () => {
  it('is on for new designs and survives saving', () => {
    const doc = createDocument(CHAPEL_OF_GRACE)
    expect(doc.fit).toBe(true)
    expect(normalizeDocument(JSON.parse(JSON.stringify(doc)), CHAPEL_OF_GRACE).fit).toBe(true)
  })
  it('is never added to a design saved before it existed', () => {
    const old = createDocument(CHAPEL_OF_GRACE)
    delete old.fit
    expect(normalizeDocument(old, CHAPEL_OF_GRACE)).not.toHaveProperty('fit')
  })
})

describe.each(Object.keys(V2_MANIFEST))('%s', (id) => {
  const pack = getPack(id)

  it('has a pack whose defaults are valid', () => {
    expect(pack.id).toBe(id)
    expect(pack.palettes[pack.defaultTheme.palette]).toBeTruthy()
    expect(pack.backgrounds[pack.defaultTheme.background]).toBeTruthy()
    expect(pack.fontPairs).toContain(pack.defaultTheme.fontPair)
    for (const pair of pack.fontPairs) expect(FONT_PAIRS[pair]).toBeTruthy()
    for (const key of Object.values(pack.palettes).flatMap(Object.keys)) expect(key).toMatch(/^[a-zA-Z]+$/)
    expect(MUSIC_LIBRARY.some((t) => t.id === pack.defaultMusic.trackId)).toBe(true)
  })

  it('survives saving and loading unchanged', () => {
    const doc = createDocument(pack)
    expect(normalizeDocument(JSON.parse(JSON.stringify(doc)), pack)).toEqual(doc)
  })

  it('keeps every default text inside the limits of its form', () => {
    for (const s of createDocument(pack).sections) {
      for (const f of getFields(s.type, pack)) {
        if (f.max && typeof s.content[f.key] === 'string') expect(s.content[f.key].length, `${s.type}.${f.key}`).toBeLessThanOrEqual(f.max)
      }
    }
  })

  it('can get every other section', () => {
    let doc = createDocument(pack)
    for (const type of ADDABLE_TYPES) if (!findSection(doc, type)) doc = addSection(doc, type, pack).doc
    for (const type of ADDABLE_TYPES) expect(Object.keys(findSection(doc, type).content), type).not.toHaveLength(0)
  })

  it('can switch its opening screen only when the classic design has none', () => {
    const doc = createDocument(pack)
    const opener = findSection(doc, 'opener')
    expect(canHide('opener', pack)).toBe(Boolean(pack.optionalOpener))
    expect(opener.hidden).toBe(Boolean(pack.optionalOpener))
    expect(findSection(toggleHidden(doc, opener.id, pack), 'opener').hidden).toBe(false)
  })
})

it('names a couple with "&" and a housewarming without', () => {
  expect(inviteNames({ name1: 'A', name2: 'B' }, CHAPEL_OF_GRACE)).toBe('A & B')
  expect(inviteNames({ name1: 'Puja', name2: 'Nest' }, getPack('modernhearth'))).toBe('Puja · Nest')
})
