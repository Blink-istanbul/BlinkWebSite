-- The title of the home page names the city, and the Turkish one fits into a search result. A title that somebody has written in the panel stays as it is.
update settings set value = jsonb_set(value, '{title}', '{"en": "BLINK | Creative Agency & AI Production Studio in Istanbul", "tr": "BLINK | Kreatif Ajans ve Yapay Zekâ Prodüksiyonu, İstanbul"}'), updated_at = now()
where key = 'seo' and value->'title' = '{"en": "BLINK | Independent Creative Agency & AI Production Studio", "tr": "BLINK | Bağımsız Kreatif Ajans ve Yapay Zekâ Prodüksiyon Stüdyosu"}';
