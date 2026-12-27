# -*- coding: utf-8 -*-
import os
import json
import re

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

def parse_chapter_meta(filename, content):
    content = content.lstrip('\ufeff').strip()
    
    # 从正文第一行提取标题
    full_title = ""
    for line in content.splitlines():
        line = line.strip()
        if line.startswith('# '):
            full_title = line[2:].strip()
            break
        elif line.startswith('## '):
            full_title = line[3:].strip()
            break

    clean_name = filename[:-3]
    if not full_title:
        full_title = clean_name

    # 提取章节序号数字
    m_chap = re.search(r'第(\d+)章', filename) or re.search(r'第(\d+)章', full_title)
    if m_chap:
        num = int(m_chap.group(1))
        label = f"第{num}章"
    elif '附录' in filename or '附录' in full_title:
        num = 999
        label = "附录"
    else:
        m_lead = re.match(r'^(\d+)[-_]', filename)
        if m_lead:
            num = int(m_lead.group(1))
            label = f"第{num}章"
        else:
            num = 999
            label = "扩展"

    # 提取简短展示标题（去掉“第X章”前缀）
    display_title = full_title
    display_title = re.sub(r'^第\d+章\s*', '', display_title)
    display_title = re.sub(r'^附录\s*', '', display_title)
    display_title = re.sub(r'^\d+[-_]', '', display_title)
    display_title = display_title.strip()

    return num, label, display_title, full_title

def collect_chapters():
    sections = [
        ("02-高中数学", "高中数学", "senior"),
        ("01-初中数学", "初中数学", "junior")
    ]
    
    chapters = []
    
    for folder, category, cat_id in sections:
        folder_path = os.path.join(ROOT_DIR, folder)
        if not os.path.exists(folder_path):
            continue
        
        raw_files = [f for f in os.listdir(folder_path) if f.endswith('.md')]
        file_items = []

        for f in raw_files:
            file_path = os.path.join(folder_path, f)
            with open(file_path, 'r', encoding='utf-8-sig', errors='ignore') as fp:
                content = fp.read()
            
            clean_name = f[:-3]
            num, label, display_title, full_title = parse_chapter_meta(f, content)

            file_items.append({
                "id": f"{cat_id}_{clean_name}",
                "category": category,
                "categoryId": cat_id,
                "filename": f,
                "relPath": f"{folder}/{f}",
                "order": num,
                "chapterNum": num if num != 999 else "",
                "chapterLabel": label,
                "displayTitle": display_title,
                "title": full_title,
                "content": content
            })

        # 严格按数字序号升序排序（1, 2, ..., 14, 20, 999）
        file_items.sort(key=lambda x: (x["order"], x["filename"]))
        chapters.extend(file_items)
            
    return chapters

def main():
    chapters = collect_chapters()
    output_path = os.path.join(ROOT_DIR, 'reader_data.js')
    
    js_content = "window.MATH_CHAPTERS = " + json.dumps(chapters, ensure_ascii=False, indent=2) + ";\n"
    with open(output_path, 'w', encoding='utf-8') as fp:
        fp.write(js_content)
    print(f"Successfully generated {output_path} with {len(chapters)} sorted chapters.")

if __name__ == '__main__':
    main()
