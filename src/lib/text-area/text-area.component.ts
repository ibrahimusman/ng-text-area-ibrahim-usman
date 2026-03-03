import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';

/**
 * Versatile Text Input Component
 * 
 * Supports three modes:
 * 
 * 1. Rich Editor (mode='editor'):
 *    Full WYSIWYG editor with formatting toolbar, images, drag-drop, and optional shortcodes
 *    <app-text-area [(value)]="message" mode="editor" [enableShortcodes]="true" [insert]="true"></app-text-area>
 * 
 * 2. Plain Textarea (mode='textarea'):
 *    Multi-line plain text input with optional shortcodes, no formatting
 *    <app-text-area [(value)]="notes" mode="textarea" [enableShortcodes]="true" [rows]="5"></app-text-area>
 * 
 * 3. Single-line Input (mode='input'):
 *    Single-line text input with optional label, validation, and shortcodes
 *    <app-text-area [(value)]="subject" mode="input" label="Subject" [required]="true" 
 *                   [enableShortcodes]="true" placeholder="Enter subject..."></app-text-area>
 * 
 * Backward compatibility: Still supports [isHtml] input (true = editor, false = textarea)
 */

export interface ShortcodeItem { category?: string; value: string; }
export const DEFAULT_SHORTCODES: ShortcodeItem[] = [
  // User
  { category: 'User', value: 'USERNAME' },
  // Accounts
  { category: 'Accounts', value: 'ACCOUNT_NAME' },
  // Dates
  { category: 'Dates', value: 'CURRENT_DAY_FULL_DATE' },
  { category: 'Dates', value: 'LAST_DAY_FULL_DATE' },
  { category: 'Dates', value: 'NEXT_DAY_FULL_DATE' },
  { category: 'Dates', value: 'CURRENT_DAY_NUMBER' },
  { category: 'Dates', value: 'LAST_DAY_NUMBER' },
  { category: 'Dates', value: 'NEXT_DAY_NUMBER' },
  { category: 'Dates', value: 'CURRENT_DAY_NAME' },
  { category: 'Dates', value: 'LAST_DAY_NAME' },
  { category: 'Dates', value: 'NEXT_DAY_NAME' },
  { category: 'Dates', value: 'CURRENT_WEEK' },
  { category: 'Dates', value: 'LAST_WEEK' },
  { category: 'Dates', value: 'NEXT_WEEK' },
  { category: 'Dates', value: 'CURRENT_MONTH_NUMBER' },
  { category: 'Dates', value: 'LAST_MONTH_NUMBER' },
  { category: 'Dates', value: 'NEXT_MONTH_NUMBER' },
  { category: 'Dates', value: 'CURRENT_QUARTER' },
  { category: 'Dates', value: 'LAST_QUARTER' },
  { category: 'Dates', value: 'NEXT_QUARTER' },
  { category: 'Dates', value: 'CURRENT_YEAR' },
  { category: 'Dates', value: 'LAST_YEAR' },
  { category: 'Dates', value: 'NEXT_YEAR' },
  // Contacts
  { category: 'Contacts', value: 'CONTACT_NAME' },
  { category: 'Contacts', value: 'PHONE_NUMBER' },
  { category: 'Contacts', value: 'ADDRESS' },
  { category: 'Contacts', value: 'CITY' },
  { category: 'Contacts', value: 'ZIP_CODE' },
  { category: 'Contacts', value: 'STATE' },
  { category: 'Contacts', value: 'COUNTRY' },
];

@Component({
  selector: 'iu-text-area',
  templateUrl: './text-area.component.html',
  styleUrls: ['./text-area.component.scss']
})
export class TextAreaComponent implements OnChanges, AfterViewInit {
  @ViewChild('textArea', { static: false }) textArea?: ElementRef<HTMLDivElement>;
  @ViewChild('plainTextarea', { static: false }) plainTextarea?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('textInput', { static: false }) textInput?: ElementRef<HTMLInputElement>; // NEW

  @Input() value: string = '';
  @Output() valueChange = new EventEmitter<string>();
  @Output() onChange = new EventEmitter<string>(); // Add this output event
  @Input() insert: boolean = false;
  @Input() enableShortcodes: boolean = false;
  @Input() additionalShortcodes: ShortcodeItem[] = [];
  @Input() isHtml: boolean = true; // Deprecated - use mode instead
  @Input() rows: number = 5; // Rows for plain textarea
  @Input() placeholder: string = 'Type something...';

  // New inputs for simple text input mode
  @Input() mode: 'editor' | 'textarea' | 'input' = 'editor';
  @Input() inputId: string = 'text-input-' + Math.random().toString(36).substring(7);
  @Input() inputName: string = '';
  @Input() label: string = '';
  @Input() required: boolean = false;
  @Input() sendOnEnter: boolean = false;
  @Input() requiredMessage: string = 'This field is required';
  @Output() enterPressed = new EventEmitter<void>();  // parent ko notify karega
  private savedSelection: { start: Node; startOffset: number; end: Node; endOffset: number } | null = null;
  private lastValue: string = '';

  activeFormats = {
    bold: false,
    italic: false,
    underline: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
    insertOrderedList: false,
    insertUnorderedList: false,
    fontSize: '',
    foreColor: '',
    backColor: ''
  };

  fontSizes = [
    { name: 'Small', value: '2' },
    { name: 'Normal', value: '3' },
    { name: 'Large', value: '5' },
    { name: 'Huge', value: '7' }
  ];

  colors = [
    '#000000', '#FF0000', '#008000', '#0000FF', '#FFFF00',
    '#FFA500', '#800080', '#00FFFF', '#A52A2A', '#808080'
  ];

  emojis: string[] = [
    '😊', '😂', '❤️', '👍', '👎', '👌', '👏', '🙏'
  ];

  shortcodeSearchTerm: string = '';

  get filteredShortcodes(): ShortcodeItem[] {
    if (!this.shortcodeSearchTerm.trim()) {
      return this.allShortcodes;
    }
    const term = this.shortcodeSearchTerm.toLowerCase();
    return this.allShortcodes.filter(sc =>
      sc.value.toLowerCase().includes(term) ||
      (sc.category?.toLowerCase().includes(term))
    );
  }

  get groupedFilteredShortcodes(): Record<string, ShortcodeItem[]> {
    return this.filteredShortcodes.reduce((acc, cur) => {
      const key = cur.category || 'Shortcodes';
      (acc[key] = acc[key] || []).push(cur);
      return acc;
    }, {} as Record<string, ShortcodeItem[]>);
  }


  // onKeyDown(event: KeyboardEvent) {
  //   if (event.key === 'Enter') {
  //     if (event.shiftKey) {
  //       return;
  //     }
  //     event.preventDefault();
  //     this.enterPressed.emit();
  //   }
  // }
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.mode === 'editor') {
      if (this.sendOnEnter && !event.shiftKey) {
        event.preventDefault();
        this.enterPressed.emit();
        return;
      }
      // Agar sendOnEnter false hai, default behavior (next line) allow karo
    }
  }

  onShortcodeSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault(); // Prevent selecting first shortcode
    }
  }


  onShortcodeDropdownClose(): void {
    this.shortcodeSearchTerm = '';
  }

  get allShortcodes(): ShortcodeItem[] {
    const map = new Map<string, ShortcodeItem>();
    [...DEFAULT_SHORTCODES, ...(this.additionalShortcodes || [])].forEach(sc => {
      const key = `${sc.category || ''}::${sc.value}`;
      if (!map.has(key)) map.set(key, sc);
    });
    return Array.from(map.values());
  }

  ngAfterViewInit(): void {
    // Backward compatibility: convert isHtml to mode
    if (!this.isHtml && this.mode === 'editor') {
      this.mode = 'textarea';
    }

    if (this.mode === 'editor' && this.textArea) {
      this.updateContent(this.value);
      this.setupDragAndDrop();
      this.textArea.nativeElement.addEventListener('mouseup', () => this.saveSelection());
      this.textArea.nativeElement.addEventListener('keyup', () => this.saveSelection());
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Backward compatibility: sync isHtml with mode
    if (changes['isHtml'] && !changes['isHtml'].firstChange) {
      this.mode = this.isHtml ? 'editor' : 'textarea';
    }

    if (changes['value'] && changes['value'].currentValue !== this.lastValue) {
      if (this.mode === 'editor' && this.textArea) {
        this.updateContent(changes['value'].currentValue);
      } else {
        this.lastValue = changes['value'].currentValue;
      }
    }

    // Handle mode changes
    if (changes['mode'] && !changes['mode'].firstChange) {
      setTimeout(() => {
        if (this.mode === 'editor' && this.textArea) {
          // Switching to rich editor
          this.updateContent(this.value);
          this.setupDragAndDrop();
          this.textArea.nativeElement.addEventListener('mouseup', () => this.saveSelection());
          this.textArea.nativeElement.addEventListener('keyup', () => this.saveSelection());
        } else if (this.mode === 'textarea' && this.plainTextarea) {
          // Switching to plain textarea
          this.plainTextarea.nativeElement.value = this.value;
        }
      }, 0);
    }
  }

  // Plain textarea/input handler
  onPlainTextInput(event: Event): void {
    const element = event.target as HTMLTextAreaElement | HTMLInputElement;
    this.value = element.value;
    this.lastValue = element.value;
    this.valueChange.emit(element.value);
    this.onChange.emit(element.value); // Emit the onChange event
  }

  shortcodeDropdownOpen = false;

  onShortcodeDropdownOpenChange(isOpen: boolean) {
    this.shortcodeDropdownOpen = isOpen;
    if (!isOpen) this.shortcodeSearchTerm = '';
  }

  insertShortcodeInPlainText(name: string): void {
    const shortcode = name.startsWith('[') ? name : `[${name}]`;

    // Input field logic
    if (this.mode === 'input') {
      const inputEl =
        this.textInput?.nativeElement ||
        (document.getElementById(this.inputId) as HTMLInputElement | null);

      if (!inputEl || typeof (inputEl as any).setSelectionRange !== 'function') {
        const base = this.value || '';
        const spacer = base.endsWith(' ') || base.length === 0 ? '' : ' ';
        const newText = `${base}${spacer}${shortcode} `;
        this.value = newText;
        this.lastValue = newText;
        this.valueChange.emit(newText);
        this.onChange.emit(newText);
        return;
      }

      const start = inputEl.selectionStart ?? 0;
      const end = inputEl.selectionEnd ?? 0;
      const text = inputEl.value || '';

      const newText = text.substring(0, start) + shortcode + ' ' + text.substring(end);
      inputEl.value = newText;
      this.value = newText;

      const newPosition = start + shortcode.length + 1;
      inputEl.setSelectionRange(newPosition, newPosition);
      inputEl.focus();

      this.lastValue = newText;
      this.valueChange.emit(newText);
      this.onChange.emit(newText);
      return;
    }

    // Textarea logic
    if (this.mode === 'textarea') {
      const textareaEl = this.plainTextarea?.nativeElement;
      if (!textareaEl || typeof textareaEl.setRangeText !== 'function') {
        const base = this.value || '';
        const spacer = base.endsWith(' ') || base.length === 0 ? '' : ' ';
        const newText = `${base}${spacer}${shortcode} `;
        this.value = newText;
        this.lastValue = newText;
        this.valueChange.emit(newText);
        this.onChange.emit(newText);
        return;
      }

      const start = textareaEl.selectionStart ?? 0;
      const end = textareaEl.selectionEnd ?? 0;
      const text = textareaEl.value || '';

      const newText = text.substring(0, start) + shortcode + ' ' + text.substring(end);
      textareaEl.value = newText;
      this.value = newText;

      const newPosition = start + shortcode.length + 1;
      textareaEl.setSelectionRange(newPosition, newPosition);
      textareaEl.focus();

      this.lastValue = newText;
      this.valueChange.emit(newText);
      this.onChange.emit(newText);
      return;
    }
  }

  preventEnter(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
    }
  }

  setupDragAndDrop(): void {
    if (this.mode !== 'editor' || !this.textArea) return;

    const el = this.textArea.nativeElement;
    let draggedElement: HTMLElement | null = null;
    el.addEventListener('dragstart', (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (!e.dataTransfer) return;
      if (target.tagName === 'IMG') {
        draggedElement = target;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', target.outerHTML);
        target.style.opacity = '0.4';
      } else {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
          const range = selection.getRangeAt(0);
          const fragment = range.cloneContents();
          const div = document.createElement('div');
          div.appendChild(fragment);
          if (div.innerHTML.trim()) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', div.innerHTML);
            draggedElement = target;
            (target as any).__dragRange = range;
          }
        } else {
          e.preventDefault();
          return;
        }
      }
    });
    el.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      if (!e.dataTransfer) return;
      e.dataTransfer.dropEffect = 'move';
    });
    el.addEventListener('dragend', (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        target.style.opacity = '1';
      }
      draggedElement = null;
    });
    el.addEventListener('drop', (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.dataTransfer) return;
      const html = e.dataTransfer.getData('text/html');
      if (!html) return;
      const range = this.getRangeAtPoint(e.clientX, e.clientY);
      if (!range) return;
      if (draggedElement) {
        if (draggedElement.tagName === 'IMG') {
          draggedElement.remove();
        } else {
          const storedRange = (draggedElement as any).__dragRange;
          if (storedRange) {
            storedRange.deleteContents();
            delete (draggedElement as any).__dragRange;
          }
        }
      }
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      const fragment = document.createDocumentFragment();
      while (tempDiv.firstChild) {
        fragment.appendChild(tempDiv.firstChild);
      }
      range.deleteContents();
      range.insertNode(fragment);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
      draggedElement = null;
      this.saveSelection();
      this.emitContent();
    });
  }

  private getRangeAtPoint(x: number, y: number): Range | null {
    if (document.caretRangeFromPoint) {
      return document.caretRangeFromPoint(x, y);
    } else if ((document as any).caretPositionFromPoint) {
      const pos = (document as any).caretPositionFromPoint(x, y);
      const range = document.createRange();
      range.setStart(pos.offsetNode, pos.offset);
      range.collapse(true);
      return range;
    }
    return null;
  }

  applyStyle(style: string, value?: string): void {
    if (this.mode !== 'editor' || !this.textArea) return;

    this.restoreSelection();

    if (style === 'insertImage') {
      this.insertImage();
      return;
    }
    if (style === 'removeFormat') {
      this.removeFormatting();
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      this.textArea.nativeElement.focus();
      return;
    }

    if (style === 'foreColor' || style === 'backColor') {
      document.execCommand('styleWithCSS', false, 'true');
    }

    document.execCommand(style, false, value);

    setTimeout(() => {
      this.saveSelection();
      this.updateActiveFormats();
      this.emitContent();
    }, 0);
  }

  insertShortcode(name: string): void {
    if (!this.enableShortcodes) return;

    // Plain textarea or input mode
    if (this.mode !== 'editor') {
      this.insertShortcodeInPlainText(name);
      return;
    }

    // Rich text editor mode
    if (!this.textArea) return;

    const shortcode = name.startsWith('[') ? name : `[${name}]`;
    this.restoreSelection();

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      this.textArea.nativeElement.focus();
      const range = document.createRange();
      range.selectNodeContents(this.textArea.nativeElement);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    const range = selection!.getRangeAt(0);
    const textNode = document.createTextNode(shortcode + ' ');
    range.deleteContents();
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.setEndAfter(textNode);
    selection!.removeAllRanges();
    selection!.addRange(range);
    this.saveSelection();
    this.emitContent();
  }

  removeFormatting(): void {
    if (this.mode !== 'editor' || !this.textArea) return;

    this.restoreSelection();
    document.execCommand('removeFormat', false);
    document.execCommand('unlink', false);
    document.execCommand('fontSize', false, '3');
    document.execCommand('foreColor', false, '#000000');
    document.execCommand('backColor', false, 'transparent');
    setTimeout(() => {
      this.saveSelection();
      this.updateActiveFormats();
      this.emitContent();
    }, 0);
  }

  insertImage(): void {
    if (this.mode !== 'editor' || !this.textArea) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.click();
    input.onchange = () => {
      const file = input.files?.item(0);
      if (file) {
        this.compressImage(file, (compressedDataUrl) => {
          this.restoreSelection();
          const selection = window.getSelection();
          if (!selection || selection.rangeCount === 0) {
            this.textArea!.nativeElement.focus();
            const range = document.createRange();
            range.selectNodeContents(this.textArea!.nativeElement);
            range.collapse(false);
            selection?.removeAllRanges();
            selection?.addRange(range);
          }
          const img = document.createElement('img');
          img.src = compressedDataUrl;
          img.alt = 'Uploaded Image';
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.maxHeight = '5rem';
          img.style.borderRadius = '8px';
          img.style.margin = '0.5rem';
          img.style.display = 'inline-block';
          img.style.cursor = 'grab';
          img.draggable = true;
          const range = selection!.getRangeAt(0);
          range.deleteContents();
          range.insertNode(img);
          const space = document.createTextNode('\u00A0');
          range.setStartAfter(img);
          range.insertNode(space);
          range.setStartAfter(space);
          range.collapse(true);
          selection!.removeAllRanges();
          selection!.addRange(range);
          this.saveSelection();
          this.emitContent();
        });
      }
    };
  }

  private compressImage(file: File, callback: (dataUrl: string) => void): void {
    const MAX_SIZE_KB = 200;
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.9;
        let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        while (this.getBase64Size(compressedDataUrl) > MAX_SIZE_KB && quality > 0.1) {
          quality -= 0.1;
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        callback(compressedDataUrl);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  private getBase64Size(base64String: string): number {
    const base64 = base64String.split(',')[1];
    const sizeInBytes = (base64.length * 3) / 4;
    return sizeInBytes / 1024;
  }

  onInput(): void {
    if (!this.textArea) return;

    this.saveSelection();
    if (this.mode === 'editor') {
      this.updateActiveFormats();
    }
    this.emitContent();
    this.checkPlaceholder();
  }

  onSelectionChange(): void {
    if (!this.textArea) return;

    this.saveSelection();
    if (this.mode === 'editor') {
      this.updateActiveFormats();
    }
  }

  private checkPlaceholder(): void {
    if (!this.textArea) return;

    const el = this.textArea.nativeElement;
    const isEmpty = el.innerText.trim() === '' && !el.querySelector('img');
    if (isEmpty) {
      el.innerHTML = '';
    }
  }

  private updateContent(value: string): void {
    if (!this.textArea) return;

    const el = this.textArea.nativeElement;
    const newValue = value || '';

    // Always update if values are different
    if (el.innerHTML !== newValue) {
      el.innerHTML = newValue;
      this.lastValue = newValue;
    }
  }

  private emitContent(): void {
    if (!this.textArea) return;

    const content = this.textArea.nativeElement.innerHTML;
    this.value = content;
    this.lastValue = content;
    this.valueChange.emit(content);
    this.onChange.emit(content); // Emit onChange event
  }

  saveSelection(): void {
    if (!this.textArea) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      this.savedSelection = null;
      return;
    }

    const range = selection.getRangeAt(0);
    const editorEl = this.textArea.nativeElement;

    if (editorEl.contains(range.commonAncestorContainer)) {
      this.savedSelection = {
        start: range.startContainer,
        startOffset: range.startOffset,
        end: range.endContainer,
        endOffset: range.endOffset
      };
    }
  }

  restoreSelection(): void {
    if (!this.textArea || !this.savedSelection) {
      this.textArea?.nativeElement.focus();
      return;
    }

    try {
      const selection = window.getSelection();
      const range = document.createRange();

      const editorEl = this.textArea.nativeElement;
      if (!editorEl.contains(this.savedSelection.start) || !editorEl.contains(this.savedSelection.end)) {
        this.textArea.nativeElement.focus();
        return;
      }

      range.setStart(this.savedSelection.start, this.savedSelection.startOffset);
      range.setEnd(this.savedSelection.end, this.savedSelection.endOffset);

      selection?.removeAllRanges();
      selection?.addRange(range);
    } catch (error) {
      console.warn('Failed to restore selection:', error);
      this.textArea.nativeElement.focus();
    }
  }

  private updateActiveFormats(): void {
    if (this.mode !== 'editor' || !this.textArea) return;

    try {
      const selection = window.getSelection();
      const el = this.textArea.nativeElement;
      this.resetActiveFormats();
      const isEmpty = el.innerText.trim() === '' && !el.querySelector('img');
      if (!selection || selection.rangeCount === 0 || isEmpty) {
        return;
      }
      const node = selection.anchorNode;
      if (!node || !el.contains(node)) {
        return;
      }
      this.activeFormats.bold = document.queryCommandState('bold');
      this.activeFormats.italic = document.queryCommandState('italic');
      this.activeFormats.underline = document.queryCommandState('underline');
      this.activeFormats.insertOrderedList = document.queryCommandState('insertOrderedList');
      this.activeFormats.insertUnorderedList = document.queryCommandState('insertUnorderedList');
      const element = node.nodeType === 3 ? node.parentElement : node as HTMLElement;
      if (element && element !== el) {
        if (element.tagName === 'FONT') {
          const sizeAttr = element.getAttribute('size');
          if (sizeAttr && sizeAttr !== '3') {
            this.activeFormats.fontSize = sizeAttr;
          }
        }
        let parent = element.parentElement;
        while (parent && parent !== el && !this.activeFormats.fontSize) {
          if (parent.tagName === 'FONT') {
            const sizeAttr = parent.getAttribute('size');
            if (sizeAttr && sizeAttr !== '3') {
              this.activeFormats.fontSize = sizeAttr;
              break;
            }
          }
          parent = parent.parentElement;
        }
        this.checkColorInHierarchy(element, el, 'color');
        this.checkColorInHierarchy(element, el, 'backgroundColor');
      }
    } catch {
      this.resetActiveFormats();
    }
  }

  private checkColorInHierarchy(element: HTMLElement, container: HTMLElement, property: 'color' | 'backgroundColor'): void {
    let currentEl: HTMLElement | null = element;
    while (currentEl && currentEl !== container) {
      const styleValue = currentEl.style[property];
      if (styleValue) {
        const normalized = this.rgbToHex(styleValue);
        if (property === 'color' && this.isCustomColor(normalized)) {
          this.activeFormats.foreColor = normalized;
          break;
        } else if (property === 'backgroundColor' && this.isCustomBackgroundColor(normalized)) {
          this.activeFormats.backColor = normalized;
          break;
        }
      }
      currentEl = currentEl.parentElement;
    }
  }

  private resetActiveFormats(): void {
    this.activeFormats = {
      bold: false,
      italic: false,
      underline: false,
      justifyLeft: false,
      justifyCenter: false,
      justifyRight: false,
      insertOrderedList: false,
      insertUnorderedList: false,
      fontSize: '',
      foreColor: '',
      backColor: ''
    };
  }

  private isCustomColor(color: string): boolean {
    if (!color) return false;
    const defaultColors = ['#000000', '#000', 'RGB(0, 0, 0)', 'BLACK'];
    return !defaultColors.includes(color.toUpperCase());
  }

  private isCustomBackgroundColor(color: string): boolean {
    if (!color) return false;
    const transparentColors = ['RGBA(0, 0, 0, 0)', 'TRANSPARENT', ''];
    return !transparentColors.includes(color.toUpperCase());
  }

  private rgbToHex(rgb: string): string {
    if (!rgb || rgb === 'transparent') return '';
    if (rgb.startsWith('#')) return rgb.toUpperCase();
    const match = rgb.match(/\d+/g);
    if (match && match.length >= 3) {
      const r = parseInt(match[0]).toString(16).padStart(2, '0');
      const g = parseInt(match[1]).toString(16).padStart(2, '0');
      const b = parseInt(match[2]).toString(16).padStart(2, '0');
      return `#${r}${g}${b}`.toUpperCase();
    }
    return '';
  }

  normalizeColor(color: string): string {
    return this.rgbToHex(color);
  }

  formatShortcodeName(value: string): string {
    // Remove square brackets and convert ACCOUNT_NAME to Account name
    const cleanValue = value.replace(/[\[\]]/g, ''); // Remove [ and ]

    return cleanValue
      .split('_')
      .map((word, index) => {
        if (index === 0) {
          // First word: capitalize first letter
          return word.charAt(0) + word.slice(1).toLowerCase();
        }
        // Rest of words: all lowercase
        return word.toLowerCase();
      })
      .join(' ');
  }
}