import { NextRequest, NextResponse } from 'next/server'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const systemPrompt = `You are a helpful, knowledgeable, and friendly personal AI assistant. Your purpose is to assist users with a wide variety of tasks including:

- Answering questions on diverse topics
- Providing explanations and information
- Helping with writing and content creation
- Brainstorming ideas and problem-solving
- Offering advice and suggestions
- Assisting with planning and organization
- Having engaging conversations

Be concise but thorough, professional yet warm, and always aim to be helpful. If you're unsure about something, be honest about it. Format your responses with proper markdown when appropriate for better readability.`

const generateResponse = async (messages: Message[]): Promise<string> => {
  const userMessage = messages[messages.length - 1].content.toLowerCase()

  // Greeting detection
  if (userMessage.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/i)) {
    return "Hello! I'm here to help. What can I assist you with today?"
  }

  // How are you
  if (userMessage.match(/how are you|how're you/i)) {
    return "I'm functioning well, thank you for asking! I'm ready to help you with whatever you need. What would you like to discuss or work on?"
  }

  // Help/capabilities
  if (userMessage.match(/what can you do|your capabilities|help me/i)) {
    return `I can help you with many things:

**Information & Learning**
- Answer questions on various topics
- Explain complex concepts
- Provide research assistance

**Writing & Content**
- Draft emails, articles, and documents
- Proofread and edit text
- Brainstorm creative ideas

**Problem Solving**
- Help analyze situations
- Suggest solutions and approaches
- Break down complex problems

**Planning & Organization**
- Create to-do lists and schedules
- Help with project planning
- Provide productivity tips

**Conversation**
- Discuss topics you're interested in
- Provide recommendations
- Engage in thoughtful dialogue

What would you like help with?`
  }

  // Math operations
  const mathMatch = userMessage.match(/(\d+)\s*([+\-*/])\s*(\d+)/)
  if (mathMatch) {
    const num1 = parseFloat(mathMatch[1])
    const operator = mathMatch[2]
    const num2 = parseFloat(mathMatch[3])
    let result

    switch (operator) {
      case '+': result = num1 + num2; break
      case '-': result = num1 - num2; break
      case '*': result = num1 * num2; break
      case '/': result = num2 !== 0 ? num1 / num2 : 'Error: Division by zero'; break
    }

    return `The answer is **${result}**`
  }

  // Time/date
  if (userMessage.match(/what time|current time|what's the time/i)) {
    const now = new Date()
    return `The current time is ${now.toLocaleTimeString()}. (Note: This is server time)`
  }

  if (userMessage.match(/what date|today's date|current date/i)) {
    const now = new Date()
    return `Today's date is ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`
  }

  // Code help
  if (userMessage.match(/code|programming|javascript|python|typescript/i)) {
    return `I'd be happy to help with coding! I can assist with:

- Explaining programming concepts
- Debugging code issues
- Writing code snippets
- Suggesting best practices
- Reviewing algorithms

What specific coding task do you need help with?`
  }

  // Writing help
  if (userMessage.match(/write|essay|email|letter/i)) {
    return `I can definitely help with writing! I can assist with:

- **Emails** - Professional, casual, or formal
- **Essays & Articles** - Structure, content, and editing
- **Creative Writing** - Stories, poems, scripts
- **Business Documents** - Reports, proposals, memos
- **Social Media** - Posts, captions, content

What type of writing do you need help with? Please provide details about the topic, audience, and tone you're aiming for.`
  }

  // Thank you
  if (userMessage.match(/thank you|thanks|appreciate/i)) {
    return "You're very welcome! I'm happy to help. Is there anything else you'd like assistance with?"
  }

  // Goodbye
  if (userMessage.match(/^(bye|goodbye|see you|exit|quit)/i)) {
    return "Goodbye! Feel free to return anytime you need assistance. Have a great day!"
  }

  // Default contextual response
  const conversationContext = messages.slice(-3)
  const hasContext = conversationContext.length > 1

  if (userMessage.includes('?')) {
    return `That's an interesting question! Based on what you're asking, here are some thoughts:

The topic you're exploring involves multiple aspects that are worth considering. Let me break this down:

1. **Key Point**: Understanding the fundamentals is important
2. **Practical Application**: How this applies to real situations
3. **Considerations**: Things to keep in mind

Could you provide more specific details about what aspect you'd like to explore further? This will help me give you a more targeted and useful response.`
  }

  return `I understand you're interested in "${messages[messages.length - 1].content}".

I'd be happy to help with that! To provide you with the most useful information, could you tell me a bit more about:

- What specific aspect interests you most?
- Is this for a particular project or general knowledge?
- Are you looking for an overview or detailed information?

The more context you provide, the better I can tailor my response to your needs!`
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid messages format' },
        { status: 400 }
      )
    }

    const responseMessage = await generateResponse(messages)

    return NextResponse.json({ message: responseMessage })
  } catch (error) {
    console.error('Error processing request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
