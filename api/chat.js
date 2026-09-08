export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { question } = req.body || {};

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: "مهرباني وکړئ پوښتنه ولیکئ"
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "OPENAI_API_KEY په Vercel کې نه ده تنظیم شوې"
      });
    }

    // ۱. دلته مو رسمي انډپاینټ (v1/chat/completions) ته بدل کړ
    const response = await fetch("https://openai.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      // ۲. د باډي سټرکچر د رسمي سټنډرډ سره سم شو
      body: JSON.stringify({
        model: "gpt-4o", // دلته مو نوی او رسمي ماډل وکاراوه
        messages: [
          { 
            role: "system", 
            content: "ته SM AI یې. له کارونکي سره په پښتو کې ساده، دوستانه او ګټور ځوابونه ورکوه." 
          },
          { 
            role: "user", 
            content: question 
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "OpenAI API error"
      });
    }

    // ۳. د ځواب د راخیستلو طریقه هم د نوې ډېټا مطابق شوه
    const answer = data.choices?.[0]?.message?.content || "بخښنه، ځواب ترلاسه نه شو.";

    return res.status(200).json({ answer });

  } catch (error) {
    return res.status(500).json({
      error: "د سرور ستونزه رامنځته شوه",
      details: error.message
    });
  }
}
