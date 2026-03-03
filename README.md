# ng-text-area-ibrahim-usman

[![npm version](https://img.shields.io/npm/v/ng-text-area-ibrahim-usman.svg)](https://www.npmjs.com/package/ng-text-area-ibrahim-usman)
[![npm downloads](https://img.shields.io/npm/dm/ng-text-area-ibrahim-usman.svg)](https://www.npmjs.com/package/ng-text-area-ibrahim-usman)
[![GitHub stars](https://img.shields.io/github/stars/ibrahimusman/ng-text-area-ibrahim-usman?style=social)](https://github.com/ibrahimusman/ng-text-area-ibrahim-usman)
[![GitHub issues](https://img.shields.io/github/issues/ibrahimusman/ng-text-area-ibrahim-usman)](https://github.com/ibrahimusman/ng-text-area-ibrahim-usman/issues)

Beginner-friendly Angular text component with 3 modes:
- rich editor (`editor`)
- plain textarea (`textarea`)
- single-line input (`input`)

## Author

**Ibrahim Usman (MSCS)**  
Email: **ibrahimusmangui25@gmail.com**

## 1) Install

```bash
npm i ng-text-area-ibrahim-usman @ng-bootstrap/ng-bootstrap
```

## 2) Import module

```ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TextAreaLibModule } from 'ng-text-area-ibrahim-usman';

@NgModule({
	imports: [CommonModule, FormsModule, NgbDropdownModule, TextAreaLibModule]
})
export class SharedModule {}
```

## 3) Basic usage (copy/paste)

Component TS:

```ts
message = '';
subject = '';
notes = '';
```

Rich editor mode:

```html
<iu-text-area
	[(value)]="message"
	mode="editor"
	[enableShortcodes]="true"
	[insert]="true"
	placeholder="Type your message...">
</iu-text-area>
```

Plain textarea mode:

```html
<iu-text-area
	[(value)]="notes"
	mode="textarea"
	[rows]="5"
	[enableShortcodes]="true">
</iu-text-area>
```

Input mode:

```html
<iu-text-area
	[(value)]="subject"
	mode="input"
	label="Subject"
	[required]="true"
	[enableShortcodes]="true"
	placeholder="Enter subject...">
</iu-text-area>
```

## 4) Useful inputs / outputs

Inputs:
- `value`, `mode`, `placeholder`
- `enableShortcodes`, `additionalShortcodes`
- `insert` (image insertion in editor mode)
- `rows`
- `label`, `required`, `requiredMessage`
- `sendOnEnter`

Outputs:
- `valueChange`
- `onChange`
- `enterPressed`

## 5) Publish (owner)

```bash
ng build text-area-lib
cd dist/text-area-lib
npm publish --access public
```

Package link after publish:

`https://www.npmjs.com/package/ng-text-area-ibrahim-usman`

## Common issues

- Dropdown not opening: ensure `NgbDropdownModule` is imported.
- Component not found: import `TextAreaLibModule` in the current module.
- Two-way binding not working: ensure `FormsModule` is imported.

## Support

If this package helps you, please give it a star on GitHub:

`https://github.com/ibrahimusman/ng-text-area-ibrahim-usman`
