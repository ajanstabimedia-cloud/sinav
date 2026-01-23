
import { Question, ResourceItem } from "../types";

const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTFE64x-5jYKfH3DgLnJzPKhK6e4LCQ28mFurq7pC-rGQrTHVuYdNEg7M4pF1bFNLdMO6pU_M3VrFQO/pub?gid=1864391399&single=true&output=csv';
const MOCK_CSV_URL = 'https://docs.google.com/spreadsheets/d/1QaZx2-c36ZeoNbi5h4QbwoZiKB-0w3F_R5lqC0vvkCo/export?format=csv';
const GLOSSARY_CSV_URL = 'https://docs.google.com/spreadsheets/d/1QaZx2-c36ZeoNbi5h4QbwoZiKB-0w3F_R5lqC0vvkCo/export?format=csv&gid=504409846';
const RESOURCES_API_URL = 'https://script.google.com/macros/s/AKfycbyWUTMvPzAdCUGgf1J5gU7IX8X4IZkYS8mmInP6OTvdygnjcwKOk-U3spZcSg42pfxR/exec';

// Helper for fetching with retry and timeout
const fetchWithRetry = async (url: string, retries = 3, backoff = 1000, timeout = 8000): Promise<Response> => {
    for (let i = 0; i < retries; i++) {
        try {
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), timeout);
            
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(id);
            
            if (!response.ok) {
                 // If 4xx/5xx, throw to catch block to retry or fail
                 throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response;
        } catch (error) {
            console.warn(`Fetch attempt ${i + 1} failed for ${url}`, error);
            if (i === retries - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, backoff * (i + 1))); // Linear backoff
        }
    }
    throw new Error("Unreachable");
};

// Helper to normalize topic names from CSV to our short app keys
const normalizeTopicName = (csvTopic: string): string => {
    if (!csvTopic) return "Diğer";
    if (csvTopic.includes("Maarif Modeli") || csvTopic.includes("Türkiye Yüzyılı")) return "Maarif Modeli";
    if (csvTopic.includes("İnkılap") || csvTopic.includes("Atatürkçülük")) return "İnkılap Tarihi";
    if (csvTopic.includes("Mevzuat")) return "Mevzuat";
    if (csvTopic.includes("Eğitim Bilimleri")) return "Eğitim Bilimleri";
    if (csvTopic.includes("Genel Kültür")) return "Genel Kültür";
    return csvTopic;
};

// Helper to convert Google Drive view links to direct download/display links
const convertDriveLink = (link: string, type: 'image' | 'audio' | 'other'): string => {
    if (!link) return "";
    try {
        let id = "";
        // Match /d/ID/ pattern (common in view links)
        const idMatch = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (idMatch && idMatch[1]) id = idMatch[1];
        
        // Match id=ID pattern (common in open/uc links or share links)
        if (!id) {
             const idParamMatch = link.match(/[?&]id=([a-zA-Z0-9_-]+)/);
             if (idParamMatch && idParamMatch[1]) id = idParamMatch[1];
        }

        if (id) {
            // CRITICAL FIX: For images, use lh3.googleusercontent.com/d/ID
            // This endpoint bypasses standard Drive viewer blocks for direct embedding <img> tags
            if (type === 'image') {
                return `https://lh3.googleusercontent.com/d/${id}`;
            }

            // For audio, 'export=download' allows streaming in <audio> tags better.
            const exportType = type === 'audio' ? 'download' : 'view'; 
            return `https://drive.google.com/uc?export=${exportType}&id=${id}`;
        }
    } catch (e) {
        return link;
    }
    return link;
};

export const parseCSV = (text: string): string[][] => {
    const rows: string[][] = [];
    const lines = text.split('\n').slice(1);
    lines.forEach(line => {
        // Handle quotes loosely
        const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        const finalCols = cols.map(c => c ? c.trim().replace(/^"|"$/g, '') : '');
        if (finalCols.length > 1) rows.push(finalCols);
    });
    return rows;
};

export const fetchQuestions = async (): Promise<Question[]> => {
    try {
        // Add cache busting
        const response = await fetchWithRetry(`${SHEET_CSV_URL}&t=${Date.now()}`);
        const text = await response.text();
        const rows = parseCSV(text);
        return rows.map(row => ({
            text: row[1],
            options: [row[2], row[3], row[4], row[5], row[6]],
            answer: {'A':0,'B':1,'C':2,'D':3,'E':4}[row[7]] || 0,
            topic: normalizeTopicName(row[8]),
            solution: row[9] || ""
        })).filter(q => q.text);
    } catch (e) {
        console.warn("Failed to fetch questions, checking offline/backup...", e);
        return [];
    }
};

export const fetchMockQuestions = async (): Promise<Question[]> => {
    try {
        const response = await fetchWithRetry(`${MOCK_CSV_URL}&t=${Date.now()}`);
        const text = await response.text();
        const rows = parseCSV(text);
        return rows.map(row => ({
            text: row[1],
            options: [row[2], row[3], row[4], row[5], row[6]],
            answer: {'A':0,'B':1,'C':2,'D':3,'E':4}[row[7]] || 0,
            topic: "Deneme Sınavı",
            solution: row[9] || ""
        })).filter(q => q.text);
    } catch (e) {
        console.warn("Mock fetch failed, using empty list");
        return [];
    }
};

export const fetchGlossary = async (): Promise<{t: string, d: string}[]> => {
    try {
        const response = await fetchWithRetry(`${GLOSSARY_CSV_URL}&t=${Date.now()}`);
        const text = await response.text();
        const rows = parseCSV(text);
        return rows.map(row => ({ t: row[0], d: row[1] })).filter(i => i.t && i.d);
    } catch (e) {
        console.warn("Glossary fetch failed");
        return [];
    }
};

export const fetchResources = async (): Promise<ResourceItem[]> => {
    try {
        // Attempt to fetch from the App Script
        const response = await fetchWithRetry(RESOURCES_API_URL);
        
        // Check content type to ensure we got JSON (sometimes GAS returns HTML error pages)
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
            console.warn("Resources API returned HTML instead of JSON. Check script permissions.");
            return [];
        }

        const json = await response.json();
        
        // Flexible data parsing to handle various script return formats
        let dataArray: any[] = [];
        
        if (Array.isArray(json)) {
            dataArray = json;
        } else if (json.data && Array.isArray(json.data)) {
            dataArray = json.data;
        } else if (json.items && Array.isArray(json.items)) {
            dataArray = json.items;
        } else if (typeof json === 'object' && json !== null) {
             // Fallback: try to find any array property
             const val = Object.values(json).find(v => Array.isArray(v));
             if (val) dataArray = val as any[];
        }
        
        return dataArray.map((item: any): ResourceItem => {
            // Helper to get property case-insensitively
            const get = (keys: string[]): string => {
                for (const k of keys) {
                    if (item[k] !== undefined && item[k] !== null) return String(item[k]);
                    // Try lowercase
                    if (item[k.toLowerCase()] !== undefined && item[k.toLowerCase()] !== null) return String(item[k.toLowerCase()]);
                }
                return "";
            };

            const name = get(['name', 'title', 'fileName', 'file']) || "Adsız Dosya";
            const link = get(['link', 'url', 'downloadUrl', 'alternateLink']);
            const mime = get(['mimeType', 'mime', 'type']);
            const category = get(['category', 'folder', 'description']) || "Genel";
            
            // Normalize type detection
            const type: 'audio' | 'image' | 'other' = 
                (mime.toLowerCase().includes('audio') || name.toLowerCase().endsWith('.mp3') || name.toLowerCase().endsWith('.wav') || name.toLowerCase().endsWith('.m4a')) ? 'audio' : 
                (mime.toLowerCase().includes('image') || name.toLowerCase().endsWith('.png') || name.toLowerCase().endsWith('.jpg') || name.toLowerCase().endsWith('.jpeg')) ? 'image' : 'other';

            return {
                name: name,
                link: convertDriveLink(link, type),
                type: type,
                category: category
            };
        }).filter(i => i.link); // Only return items with valid links
    } catch (e) {
        console.warn("Failed to fetch resources (API might be down or blocked).", e);
        return [];
    }
};

export const BADGES = [
    { id: 'b1', title: 'Stajyer', xp: 0, icon: '🌱', desc: 'Mesleğe ilk adım.' },
    { id: 'b2', title: 'Aday Öğretmen', xp: 100, icon: '📝', desc: 'Yemin töreni yaklaşıyor.' },
    { id: 'b3', title: 'Öğretmen', xp: 300, icon: '🎓', desc: 'Asil kadroya geçiş.' },
    { id: 'b4', title: 'Nöbetçi Öğretmen', xp: 600, icon: '👀', desc: 'Koridorların hakimi.' },
    { id: 'b5', title: 'Sınıf Rehber Öğretmeni', xp: 1000, icon: '📋', desc: 'Sorumluluk sahibi.' },
    { id: 'b6', title: 'Zümre Başkanı', xp: 1500, icon: '🗣️', desc: 'Ekip lideri.' },
    { id: 'b7', title: 'Proje Koordinatörü', xp: 2200, icon: '💡', desc: 'Yenilikçi fikirler.' },
    { id: 'b8', title: 'Uzman Öğretmen', xp: 3000, icon: '⭐', desc: 'Deneyim konuşuyor.' },
    { id: 'b9', title: 'Başöğretmen', xp: 4000, icon: '🌟', desc: 'Zirvedeki bilgelik.' },
    { id: 'b10', title: 'Müdür Yardımcısı', xp: 5500, icon: '📑', desc: 'İdari sulara giriş.' },
    { id: 'b11', title: 'Okul Müdürü', xp: 7500, icon: '🏫', desc: 'Okulun kaptanı.' },
    { id: 'b12', title: 'Şube Müdürü', xp: 10000, icon: '📂', desc: 'Bürokrasi ustası.' },
    { id: 'b13', title: 'İlçe Milli Eğitim Müdürü', xp: 13000, icon: '🏙️', desc: 'Yerel yönetim.' },
    { id: 'b14', title: 'Maarif Müfettişi', xp: 17000, icon: '🔍', desc: 'Denetim ve rehberlik.' },
    { id: 'b15', title: 'Milli Eğitim Bakanı', xp: 25000, icon: '🇹🇷', desc: 'Eğitimin zirvesi.' }
];

export const syllabusData: Record<string, string[]> = {
    "Maarif Modeli": [
        "Maarif Felsefesi ve Temel Yaklaşım",
        "Yetkin ve Erdemli İnsan Profili",
        "Erdem-Değer-Eylem Modeli (Çatı Değerler)",
        "Kavramsal Beceriler",
        "Sosyal-Duygusal Öğrenme Becerileri",
        "Okuryazarlık Becerileri",
        "Ölçme ve Değerlendirme Yaklaşımı"
    ],
    "Mevzuat": [
        "T.C. Anayasası",
        "1 Nolu Cumhurbaşkanlığı Kararnamesi (MEB Teşkilat ve Görevleri)",
        "657 Sayılı Devlet Memurları Kanunu",
        "1739 Sayılı Milli Eğitim Temel Kanunu",
        "222 Sayılı İlköğretim ve Eğitim Kanunu",
        "4483 Sayılı Memurlar ve Diğer Kamu Görevlilerinin Yargılanması",
        "5018 Sayılı Kamu Mali Yönetimi ve Kontrol Kanunu",
        "5442 Sayılı İl İdaresi Kanunu",
        "3071 Sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun",
        "4688 Sayılı Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu"
    ],
    "Eğitim Bilimleri": [
        "Eğitim Yönetimi Kuramları",
        "Okul Liderliği ve Yönetimi",
        "Eğitim Denetimi ve Etik",
        "Okul Güvenliği ve Sağlığı",
        "Eğitimde İnsan Kaynakları Yönetimi",
        "Eğitim ve Öğretim Uygulamaları"
    ],
    "Genel Kültür": [
        "Türk Tarihi",
        "Osmanlı Tarihi",
        "Türkiye Coğrafyası",
        "Temel Yurttaşlık Bilgisi",
        "Güncel Bilgiler"
    ],
    "İnkılap Tarihi": [
        "Milli Mücadele Dönemi",
        "Atatürk İlke ve İnkılapları",
        "Atatürk Dönemi Türk Dış Politikası"
    ]
};

// Fallback static links if API fails (can be populated manually)
export const topicSummaries: Record<string, string> = {};
