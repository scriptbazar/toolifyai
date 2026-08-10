'use server';

/**
 * @fileOverview Manages tools in Firestore with robust fallback to INITIAL_TOOLS.
 */
import { getAdminDb } from '@/lib/firebase-admin';
import { FieldValue, Timestamp, Query } from 'firebase-admin/firestore';
import { z } from 'zod';
import { type Tool, type UpsertToolInput, type ToolRequest, ToolSchema, UpsertToolInputSchema, ToolRequestSchema } from './tool-management.types';
import { revalidatePath } from 'next/cache';

const TOOLS_COLLECTION = 'tools';
const TOOL_REQUESTS_COLLECTION = 'toolRequests';

/**
 * MASTER LIST OF INITIAL TOOLS (100+ Tools)
 * Icons verified for Lucide React 0.378.0
 */
const INITIAL_TOOLS: Partial<Tool>[] = [
  // Text Tools
  { name: 'Case Converter', description: 'Convert text to UPPERCASE, lowercase, Title Case, and more.', icon: 'CaseUpper', category: 'text', plan: 'Free' },
  { name: 'Word Counter', description: 'Instantly count words, characters, sentences, and paragraphs.', icon: 'Hash', category: 'text', plan: 'Free' },
  { name: 'Remove Extra Spaces', description: 'Remove double spaces, new lines, and trim whitespace.', icon: 'Eraser', category: 'text', plan: 'Free' },
  { name: 'Find and Replace', description: 'Easily find and replace specific text using strings or regex.', icon: 'SearchCode', category: 'text', plan: 'Free' },
  { name: 'Text Repeater', description: 'Repeat any text or character thousands of times instantly.', icon: 'Repeat', category: 'text', plan: 'Free' },
  { name: 'Lorem Ipsum Generator', description: 'Generate placeholder text for designs and layouts.', icon: 'FileText', category: 'text', plan: 'Free' },
  { name: 'Reverse Text', description: 'Flip text, words, or letters horizontally and vertically.', icon: 'ArrowLeftRight', category: 'text', plan: 'Free' },
  { name: 'Emoji Remover', description: 'Instantly strip all emojis and symbols from your text.', icon: 'Smile', category: 'text', plan: 'Free' },
  { name: 'Advance Text Cleaner', description: 'Remove HTML, LaTeX, and special formatting from text.', icon: 'Wand2', category: 'text', plan: 'Free' },
  { name: 'Numbers to Word', description: 'Convert numeric values into readable English words.', icon: 'Baseline', category: 'text', plan: 'Free' },
  { name: 'Spelling Checker', description: 'Identify and fix common spelling errors in your text.', icon: 'CheckCircle', category: 'text', plan: 'Free' },
  { name: 'Text to Handwriting', description: 'Convert digital text into realistic handwritten notes.', icon: 'PenLine', category: 'text', plan: 'Pro' },
  { name: 'ASCII to Text Converter', description: 'Convert ASCII codes into readable text characters.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'Text to ASCII Converter', description: 'Transform text into its corresponding ASCII decimal codes.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'Binary to Text', description: 'Convert binary code strings into human-readable text.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'Text to Binary', description: 'Convert any text into its 8-bit binary representation.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'Morse to Text Translator', description: 'Decode Morse code signals into plain text.', icon: 'MessageSquare', category: 'text', plan: 'Free' },
  { name: 'Text to Morse Code', description: 'Convert text into Morse code signals with audio playback.', icon: 'MessageSquare', category: 'text', plan: 'Free' },
  { name: 'HTML to Markdown Converter', description: 'Convert HTML code snippets into clean Markdown format.', icon: 'FileCode', category: 'text', plan: 'Free' },
  
  // PDF Tools
  { name: 'PDF Merger', description: 'Combine multiple PDF files into one single document.', icon: 'FilePlus2', category: 'pdf', plan: 'Free' },
  { name: 'PDF Splitter', description: 'Split one PDF into multiple files or extract specific pages.', icon: 'Split', category: 'pdf', plan: 'Free' },
  { name: 'PDF Organizer', description: 'Rearrange, rotate, and manage pages within a PDF.', icon: 'Shuffle', category: 'pdf', plan: 'Free' },
  { name: 'Compress PDF', description: 'Reduce the file size of your PDF documents while keeping quality.', icon: 'FileArchive', category: 'pdf', plan: 'Free' },
  { name: 'PDF to JPG', description: 'Convert every page of a PDF into high-quality images.', icon: 'Image', category: 'pdf', plan: 'Free' },
  { name: 'PDF to Word', description: 'Extract text from PDF and export it as a Word document.', icon: 'FileText', category: 'pdf', plan: 'Free' },
  { name: 'Unlock PDF', description: 'Remove passwords and security restrictions from PDF files.', icon: 'Unlock', category: 'pdf', plan: 'Pro' },
  { name: 'Lock PDF', description: 'Protect your PDF files with a secure password and encryption.', icon: 'Lock', category: 'pdf', plan: 'Pro' },
  { name: 'PDF Page Counter', description: 'Instantly count the total pages in any PDF file.', icon: 'Hash', category: 'pdf', plan: 'Free' },
  { name: 'PDF Page Numberer', description: 'Add beautiful page numbers to your PDF documents.', icon: 'ListOrdered', category: 'pdf', plan: 'Free' },
  { name: 'PDF Signer', description: 'Draw, type, or upload your signature to any PDF.', icon: 'PenLine', category: 'pdf', plan: 'Pro' },
  { name: 'PDF Page Remover', description: 'Select and remove specific pages from a PDF document.', icon: 'FileMinus', category: 'pdf', plan: 'Free' },
  { name: 'Word to PDF', description: 'Convert Word documents (.docx) to PDF format instantly.', icon: 'FileText', category: 'pdf', plan: 'Free' },
  { name: 'Excel to PDF', description: 'Transform Excel spreadsheets into professional PDFs.', icon: 'FileText', category: 'pdf', plan: 'Free' },
  { name: 'PPT to PDF', description: 'Export PowerPoint slides to high-quality PDF files.', icon: 'FileText', category: 'pdf', plan: 'Free' },

  // AI Tools
  { name: 'AI Image Generator', description: 'Create stunning, unique images using AI prompts.', icon: 'Sparkles', category: 'ai', plan: 'Pro' },
  { name: 'Text to Speech', description: 'Convert text into natural-sounding high-quality audio.', icon: 'Volume2', category: 'ai', plan: 'Pro' },
  { name: 'Image to Text', description: 'Analyze and extract text from images using Vision AI.', icon: 'Search', category: 'ai', plan: 'Pro' },
  
  // Image Tools
  { name: 'Image Converter', description: 'Convert images between JPG, PNG, WEBP, and PDF formats.', icon: 'RefreshCw', category: 'image', plan: 'Free' },
  { name: 'Image Resizer', description: 'Change image dimensions by pixels or percentage.', icon: 'Maximize', category: 'image', plan: 'Free' },
  { name: 'Image Cropper', description: 'Crop images to standard ratios for social media and web.', icon: 'Crop', category: 'image', plan: 'Free' },
  { name: 'Image Color Extractor', description: 'Extract the dominant color palette from any image.', icon: 'Palette', category: 'image', plan: 'Free' },
  { name: 'Flip Image', description: 'Mirror images horizontally or vertically in one click.', icon: 'FlipHorizontal', category: 'image', plan: 'Free' },
  { name: 'Image Grayscale', description: 'Instantly convert colorful images into black and white.', icon: 'Contrast', category: 'image', plan: 'Free' },
  { name: 'Image Shape Converter', description: 'Cut your images into circles, hearts, hearts, and more.', icon: 'Shapes', category: 'image', plan: 'Free' },
  { name: 'Image to Base64', description: 'Convert image files into Base64 data strings.', icon: 'Code', category: 'image', plan: 'Free' },
  { name: 'Image Metadata Viewer', description: 'View hidden EXIF data and metadata of your images.', icon: 'Info', category: 'image', plan: 'Free' },
  { name: 'Image Watermark Adder', description: 'Protect your images by adding text or image watermarks.', icon: 'ShieldCheck', category: 'image', plan: 'Pro' },
  { name: 'Rotate Image', description: 'Rotate images by any degree with precision control.', icon: 'RotateCw', category: 'image', plan: 'Free' },
  { name: 'ICO Converter', description: 'Convert any image into a multi-size Windows icon file.', icon: 'Image', category: 'image', plan: 'Free' },
  { name: 'Image Compressor', description: 'Compress and optimize image file size without losing quality.', icon: 'Minimize2', category: 'image', plan: 'Free' },
  { name: 'Image Aspect Ratio Calculator', description: 'Calculate dimensions and aspect ratios for web and social graphics.', icon: 'Ruler', category: 'image', plan: 'Free' },
  { name: 'Driving Licence Photo and Signature Resizer', description: 'Resize photo and signature for Driving Licence applications.', icon: 'Image', category: 'image', plan: 'Free' },
  { name: 'NSDL PAN Card Photo and Signature Resizer', description: 'Prepare photo and sign for NSDL PAN card portal.', icon: 'Image', category: 'image', plan: 'Free' },
  { name: 'UTI PAN Card Photo and Signature Resizer', description: 'Resize photo and sign for UTI PAN card portal.', icon: 'Image', category: 'image', plan: 'Free' },
  { name: 'Image to PDF', description: 'Combine multiple image files into a single PDF document.', icon: 'FileText', category: 'image', plan: 'Free' },

  // Video & YouTube Tools
  { name: 'YouTube Video Thumbnail Downloader', description: 'Download high quality thumbnails from YouTube videos.', icon: 'Youtube', category: 'video', plan: 'Free' },
  { name: 'YouTube Video Title Extractor', description: 'Extract clean title text from any YouTube video.', icon: 'FileText', category: 'video', plan: 'Free' },
  { name: 'YouTube Video Description Extractor', description: 'Extract full video descriptions from YouTube links.', icon: 'AlignLeft', category: 'video', plan: 'Free' },
  { name: 'YouTube Region Restriction Checker', description: 'Check if a YouTube video is blocked or allowed in specific countries.', icon: 'Globe', category: 'video', plan: 'Free' },
  { name: 'YouTube Channel Logo Downloader', description: 'Download high-res channel avatars and profile pictures.', icon: 'UserCircle', category: 'video', plan: 'Free' },
  { name: 'YouTube Channel Banner Downloader', description: 'Extract and download YouTube channel channel banners.', icon: 'Image', category: 'video', plan: 'Free' },

  // Developer Tools
  { name: 'JSON Formatter', description: 'Prettify, validate, and minifier your JSON code.', icon: 'Code2', category: 'dev', plan: 'Free' },
  { name: 'Javascript Minifier', description: 'Compress your JS code to reduce load time.', icon: 'FileType', category: 'dev', plan: 'Free' },
  { name: 'CSS Minifier', description: 'Minify and optimize your CSS files.', icon: 'FileJson', category: 'dev', plan: 'Free' },
  { name: 'HTML Minifier', description: 'Remove unnecessary characters from your HTML code.', icon: 'FileCode', category: 'dev', plan: 'Free' },
  { name: 'SQL Formatter', description: 'Format complex SQL queries for better readability.', icon: 'Database', category: 'dev', plan: 'Free' },
  { name: 'Base64 Encoder and Decoder', description: 'Encode or decode text into Base64 format.', icon: 'Shuffle', category: 'dev', plan: 'Free' },
  { name: 'QR Code Generator', description: 'Create custom QR codes with logos and colors.', icon: 'QrCode', category: 'dev', plan: 'Free' },
  { name: 'QR Code Scanner', description: 'Upload and scan QR codes to extract their content.', icon: 'ScanLine', category: 'dev', plan: 'Free' },
  { name: 'Barcode Generator', description: 'Generate various types of barcodes instantly.', icon: 'Barcode', category: 'dev', plan: 'Free' },
  { name: 'Barcode Scanner', description: 'Scan and decode barcodes from uploaded images.', icon: 'Maximize', category: 'dev', plan: 'Free' },
  { name: 'Uuid Generator', description: 'Generate unique, random UUIDs (v4) for your apps.', icon: 'Fingerprint', category: 'dev', plan: 'Free' },
  { name: 'Crontab Generator', description: 'Easily build and schedule cron job expressions.', icon: 'Clock', category: 'dev', plan: 'Free' },
  { name: 'SHA256 Hash Generator', description: 'Generate secure SHA-256 cryptographic hashes for text.', icon: 'Hash', category: 'dev', plan: 'Free' },
  { name: 'Universal Hash Generator', description: 'Create MD5, SHA1, SHA512, and HMAC hashes.', icon: 'Hash', category: 'dev', plan: 'Free' },
  { name: 'Unix Timestamp Converter', description: 'Convert between Unix timestamps and readable dates.', icon: 'Timer', category: 'dev', plan: 'Free' },
  { name: 'Google Drive Direct Link Generator', description: 'Create direct download links for Google Drive files.', icon: 'Link', category: 'dev', plan: 'Free' },
  { name: 'Dropbox Direct Link Generator', description: 'Generate instant download links for Dropbox shares.', icon: 'Link', category: 'dev', plan: 'Free' },
  { name: 'OneDrive Direct Link Generator', description: 'Convert OneDrive share links to direct download URLs.', icon: 'Link', category: 'dev', plan: 'Free' },

  // SEO Tools
  { name: 'Meta Tag Generator', description: 'Create SEO-optimized title and description tags.', icon: 'Tag', category: 'seo', plan: 'Free' },
  { name: 'Title Tag Checker', description: 'Check your title tags for length and pixel width.', icon: 'Heading', category: 'seo', plan: 'Free' },
  { name: 'Keyword Density Checker', description: 'Analyze your content for keyword frequency.', icon: 'BarChart3', category: 'seo', plan: 'Free' },
  { name: 'Xml Sitemap Generator', description: 'Generate a standard sitemap.xml for search engines.', icon: 'FileCode', category: 'seo', plan: 'Free' },
  { name: 'Robots.txt Generator', description: 'Build a custom robots.txt file for your website.', icon: 'Bot', category: 'seo', plan: 'Free' },
  { name: 'Readability Score Checker', description: 'Calculate the Flesch reading ease of your text.', icon: 'BookOpen', category: 'seo', plan: 'Free' },
  { name: 'Redirect Checker', description: 'Track the full redirect chain of any URL.', icon: 'ArrowRightLeft', category: 'seo', plan: 'Free' },
  { name: 'Website Word Counter', description: 'Count total words on any live website page.', icon: 'Calculator', category: 'seo', plan: 'Free' },
  { name: 'Website Screenshot', description: 'Capture a full-page high-res screenshot of any site.', icon: 'Camera', category: 'seo', plan: 'Free' },
  { name: 'Serp Checker', description: 'Check search engine rankings for any keyword.', icon: 'Search', category: 'seo', plan: 'Pro' },
  { name: 'Favicon Checker', description: 'Verify and extract the favicon of any website.', icon: 'Globe', category: 'seo', plan: 'Free' },
  { name: 'Schema Generator', description: 'Create JSON-LD Schema markup for better SEO visibility.', icon: 'Code', category: 'seo', plan: 'Free' },

  // Calculator Tools
  { name: 'BMI Calculator', description: 'Calculate Body Mass Index for metric or imperial units.', icon: 'Activity', category: 'calculator', plan: 'Free' },
  { name: 'Age Calculator', description: 'Calculate your exact age and see next birthday countdown.', icon: 'Calendar', category: 'calculator', plan: 'Free' },
  { name: 'GPA Calculator', description: 'Calculate semester GPA based on credits and grades.', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'Loan Calculator', description: 'Estimate monthly EMI, total interest, and schedule.', icon: 'Banknote', category: 'calculator', plan: 'Free' },
  { name: 'GST Calculator', description: 'Add or remove GST with custom tax rates.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'SIP Calculator', description: 'Plan your mutual fund investments with SIP or Lumpsum.', icon: 'TrendingUp', category: 'calculator', plan: 'Free' },
  { name: 'Currency Converter', description: 'Live exchange rates for global fiat currencies.', icon: 'DollarSign', category: 'calculator', plan: 'Free' },
  { name: 'Crypto Converter', description: 'Convert between Bitcoin, Ethereum, and fiat money.', icon: 'Bitcoin', category: 'calculator', plan: 'Free' },
  { name: 'GPA to CGPA Calculator', description: 'Convert semester GPAs into a cumulative CGPA.', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'CGPA to GPA Converter', description: 'Convert CGPA from one scale (e.g. 10) to another (e.g. 4.0).', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'Marks to Percentage Calculator', description: 'Calculate percentage based on marks obtained.', icon: 'Percent', category: 'calculator', plan: 'Free' },
  { name: 'Percentage to Marks Calculator', description: 'Find how many marks you need for a specific percentage.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'CGPA to Marks Calculator', description: 'Estimate equivalent marks from your CGPA score.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Percentage to CGPA Converter', description: 'Convert your percentage into equivalent CGPA.', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'SRM to CGPA Calculator', description: 'Specific CGPA calculator for SRM University students.', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'NSC Calculator', description: 'Calculate maturity value for National Savings Certificate.', icon: 'FileText', category: 'calculator', plan: 'Free' },
  { name: 'PPF Calculator', description: 'Plan long-term savings with Public Provident Fund estimates.', icon: 'ShieldCheck', category: 'calculator', plan: 'Free' },
  { name: 'RD Calculator', description: 'Calculate returns on Recuring Deposit accounts.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'SWP Calculator', description: 'Calculate duration for Systematic Withdrawal Plans.', icon: 'TrendingDown', category: 'calculator', plan: 'Free' },
  { name: 'NPS Calculator', description: 'Estimate retirement corpus with National Pension System.', icon: 'Landmark', category: 'calculator', plan: 'Free' },
  { name: 'Gratuity Calculator', description: 'Estimate gratuity amount based on years of service.', icon: 'Award', category: 'calculator', plan: 'Free' },
  { name: 'EPF Calculator', description: 'Project your Employee Provident Fund maturity corpus.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'HRA Calculator', description: 'Calculate tax-exempt House Rent Allowance portion.', icon: 'Home', category: 'calculator', plan: 'Free' },
  { name: 'Mortgage Calculator', description: 'Calculate monthly home loan payments and interest.', icon: 'Home', category: 'calculator', plan: 'Free' },
  { name: 'Inflation Calculator', description: 'Check how inflation affects your money over time.', icon: 'TrendingUp', category: 'calculator', plan: 'Free' },
  { name: 'Loan Affordability Calculator', description: 'Find out how much loan you can afford based on income.', icon: 'Banknote', category: 'calculator', plan: 'Free' },
  { name: 'Retirement Savings Calculator', description: 'Plan how much you need to save for a comfortable retirement.', icon: 'User', category: 'calculator', plan: 'Free' },
  { name: 'Discount Calculator', description: 'Instantly find the final price after applying a discount.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Sales Tax Calculator', description: 'Calculate sales tax or find the pre-tax price.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'TDS Calculator', description: 'Estimate Tax Deducted at Source for your income.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Profit Loss Calculator', description: 'Quickly calculate profit or loss percentage for trades.', icon: 'TrendingUp', category: 'calculator', plan: 'Free' },
  { name: 'Average Calculator', description: 'Find the average, sum, and count of a list of numbers.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Credit Card Interest Calculator', description: 'See how long it will take to pay off credit card debt.', icon: 'Banknote', category: 'calculator', plan: 'Free' },

  // Ecommerce Tools
  { name: 'Amazon Shipping Label Cropper', description: 'Crop Amazon labels to 4"x6" thermal printer size.', icon: 'Scissors', category: 'ecommerce', plan: 'Free' },
  { name: 'Flipkart Shipping Label Cropper', description: 'Prepare Flipkart labels for thermal printing.', icon: 'Scissors', category: 'ecommerce', plan: 'Free' },
  { name: 'Meesho Shipping Label Cropper', description: 'Automate Meesho label cropping for fast packing.', icon: 'Scissors', category: 'ecommerce', plan: 'Free' },
  { name: 'Myntra Shipping Label Cropper', description: 'Crop Myntra labels for 4"x6" thermal printers.', icon: 'Scissors', category: 'ecommerce', plan: 'Free' },
  { name: 'Product SKU Encryptor', description: 'Securely encrypt and decrypt product SKUs using a secret key.', icon: 'KeyRound', category: 'ecommerce', plan: 'Free' },

  // Miscellaneous Tools
  { name: 'Unit Converter', description: 'Universal converter for length, mass, energy, and more.', icon: 'ArrowRightLeft', category: 'miscellaneous', plan: 'Free' },
  { name: 'Random Name Generator', description: 'Generate names by country and gender for characters.', icon: 'Users', category: 'miscellaneous', plan: 'Free' },
  { name: 'Ifsc Code to Bank Details', description: 'Find bank branch details using any IFSC code.', icon: 'Landmark', category: 'miscellaneous', plan: 'Free' },
  { name: 'Device Information Detector', description: 'View full technical details of your browser and OS.', icon: 'Globe', category: 'miscellaneous', plan: 'Free' },
  { name: 'What is My Browser', description: 'Quickly check your current browser and version details.', icon: 'Globe', category: 'miscellaneous', plan: 'Free' },
  { name: 'Internet Speed Tester', description: 'Measure your real-time download and upload speed.', icon: 'Gauge', category: 'miscellaneous', plan: 'Free' },
  { name: 'Time Zone Converter', description: 'Compare and convert times across different global zones.', icon: 'Clock', category: 'miscellaneous', plan: 'Free' },
  { name: 'Random Word Generator', description: 'Generate random words for inspiration or games.', icon: 'Shuffle', category: 'miscellaneous', plan: 'Free' },
  { name: 'Color Picker', description: 'Select and convert colors between HEX, RGB, and HSL.', icon: 'Palette', category: 'miscellaneous', plan: 'Free' },
  { name: 'Image Aspect Ratio Calculator', description: 'Find the perfect aspect ratio for any image size.', icon: 'AspectRatio', category: 'miscellaneous', plan: 'Free' },
  { name: 'WhatsApp Group Url Generator', description: 'Create HTML links for your WhatsApp group invites.', icon: 'Users', category: 'miscellaneous', plan: 'Free' },
  { name: 'Whats Chat Url Generator', description: 'Generate direct chat links for any WhatsApp number.', icon: 'MessageSquare', category: 'miscellaneous', plan: 'Free' },
  { name: 'Driving Licence Photo and Signature Resizer', description: 'Resize photo and sign for DL applications.', icon: 'Image', category: 'miscellaneous', plan: 'Free' },
  { name: 'NSDL PAN Card Photo and Signature Resizer', description: 'Prepare documents for NSDL PAN card applications.', icon: 'Image', category: 'miscellaneous', plan: 'Free' },
  { name: 'UTI PAN Card Photo and Signature Resizer', description: 'Resize photo and sign for UTI PAN card portal.', icon: 'Image', category: 'miscellaneous', plan: 'Free' },
  { name: 'Article Spinner', description: 'Rewrite articles using advanced AI for unique content.', icon: 'Sparkles', category: 'ai', plan: 'Free' },
  { name: 'AdMob Revenue Calculator', description: 'Calculate potential earnings from mobile app ads.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Date Calculator', description: 'Calculate duration between dates or add/subtract days.', icon: 'Calendar', category: 'calculator', plan: 'Free' },
  { name: 'Fuel Cost Calculator', description: 'Calculate fuel consumption, total cost, and trip expenses.', icon: 'Car', category: 'calculator', plan: 'Free' },
  { name: 'GPA to Percentage Converter', description: 'Convert your GPA score into percentage marks.', icon: 'GraduationCap', category: 'calculator', plan: 'Free' },
  { name: 'Interest Calculator', description: 'Calculate simple and compound interest easily.', icon: 'Percent', category: 'calculator', plan: 'Free' },
  { name: 'Negative Marking Calculator', description: 'Calculate competitive exam scores with negative marks.', icon: 'Calculator', category: 'calculator', plan: 'Free' },
  { name: 'Password Generator', description: 'Generate strong, secure, and customizable passwords.', icon: 'Key', category: 'dev', plan: 'Free' },
  { name: 'Password Strength Checker', description: 'Test and analyze the security strength of passwords.', icon: 'Lock', category: 'dev', plan: 'Free' },
  { name: 'PDF Page Reorder', description: 'Rearrange and reorder pages in any PDF document.', icon: 'Shuffle', category: 'pdf', plan: 'Free' },
  { name: 'Percentage Calculator', description: 'Calculate percentages, increases, decreases, and ratios.', icon: 'Percent', category: 'calculator', plan: 'Free' },
  { name: 'Rotate PDF', description: 'Rotate PDF pages by 90, 180, or 270 degrees.', icon: 'RotateCcw', category: 'pdf', plan: 'Free' },
  { name: 'File Encryption and Decryption', description: 'Encrypt or decrypt files securely using AES-256.', icon: 'Shield', category: 'dev', plan: 'Pro' },
  { name: 'URL Shortener', description: 'Shorten long web URLs into clean, trackable links.', icon: 'Link', category: 'dev', plan: 'Free' },
  { name: 'FD Calculator', description: 'Calculate maturity amount and total interest for Fixed Deposits.', icon: 'Landmark', category: 'calculator', plan: 'Free' },
  { name: 'Mutual Fund Calculator', description: 'Estimate returns on Mutual Fund SIP and Lumpsum investments.', icon: 'TrendingUp', category: 'calculator', plan: 'Free' },
  { name: 'Roman to Number Converter', description: 'Convert Roman numerals into standard decimal numbers.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'Number to Roman Converter', description: 'Convert standard numbers into Roman numerals.', icon: 'Binary', category: 'text', plan: 'Free' },
  { name: 'AdSense Revenue Calculator', description: 'Estimate Google AdSense earnings based on traffic and CTR.', icon: 'CircleDollarSign', category: 'calculator', plan: 'Free' },
  { name: 'Product Background Remover', description: 'Remove white or solid backgrounds from product photos for e-commerce listings.', icon: 'Scissors', category: 'image', plan: 'Free' },
];

const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/ & /g, ' and ').replace(/\s+/g, '-').replace(/[^\w.-]+/g, '');
};

interface GetToolsOptions {
  query?: string;
  category?: string;
  limit?: number;
  slug?: string;
  status?: string;
}

/**
 * Internal helper to seed initial tools to Firestore.
 */
async function seedInitialTools(db: FirebaseFirestore.Firestore, tools: Tool[]) {
    try {
        const batch = db.batch();
        tools.forEach(tool => {
            const docRef = db.collection(TOOLS_COLLECTION).doc(tool.slug);
            const { id, ...data } = tool;
            batch.set(docRef, data, { merge: true });
        });
        return batch.commit().then(() => console.log("Successfully seeded initial tools to Firestore.")).catch(e => console.error("Seeding error:", e.message));
    } catch (e: any) {
        console.error("Seeding catch error:", e.message);
    }
}

const DEPRECATED_SLUGS = new Set([
  'sku-encryptor',
  'youtube-banner-downloader',
  'youtube-logo-downloader',
  'whats-app-group-url-generator',
  'text-to-handwriting-converter',
  'robots.txt-generator',
  'image-grayscale-converter'
]);

const SLUG_ALIASES: Record<string, string> = {
  'sku-encryptor': 'product-sku-encryptor',
  'youtube-banner-downloader': 'youtube-channel-banner-downloader',
  'youtube-logo-downloader': 'youtube-channel-logo-downloader',
  'whats-app-group-url-generator': 'whatsapp-group-url-generator',
  'text-to-handwriting-converter': 'text-to-handwriting',
  'robots.txt-generator': 'robots-txt-generator',
  'image-grayscale-converter': 'image-grayscale',
};

/**
 * Logic to process and filter the tool list.
 */
function processList(tools: Tool[], options: GetToolsOptions): Tool[] {
    let result = tools.filter(tool => !DEPRECATED_SLUGS.has(tool.slug));
    result.sort((a, b) => a.name.localeCompare(b.name));

    if (options.query) {
        const lowercasedQuery = options.query.toLowerCase();
        result = result.filter(tool => 
            tool.name.toLowerCase().includes(lowercasedQuery) ||
            tool.description.toLowerCase().includes(lowercasedQuery)
        );
    }
    
    if (options.status !== 'all' && !options.slug) {
        result = result.filter(tool => tool.status !== 'Disabled');
    }
    
    if (options.limit) {
      result = result.slice(0, options.limit);
    }

    return result;
}

function parseCreatedAt(val: any): string {
    if (!val) return new Date().toISOString();
    if (typeof val?.toDate === 'function') {
        try {
            return val.toDate().toISOString();
        } catch (e) {
            // fallback
        }
    }
    if (val instanceof Date) return val.toISOString();
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return new Date(val).toISOString();
    return new Date().toISOString();
}

/**
 * Base function to fetch tools with robust fallback.
 */
export async function getTools(options: GetToolsOptions = {}): Promise<Tool[]> {
    const processedInitial = INITIAL_TOOLS.map(t => ({
        ...t,
        id: generateSlug(t.name!),
        slug: generateSlug(t.name!),
        status: t.status || 'Active',
        createdAt: new Date().toISOString()
    })) as Tool[];

    try {
        const adminDb = getAdminDb();
        if (!adminDb || typeof adminDb.collection !== 'function') {
            console.warn("Firestore Admin not available. Using master list fallback.");
            return processList(processedInitial, options);
        }
        
        // Fast path for single tool fetch
        if (options.slug) {
            const resolvedSlug = SLUG_ALIASES[options.slug] || options.slug;
            const docRef = adminDb.collection(TOOLS_COLLECTION).doc(resolvedSlug);
            const docSnap = await docRef.get();
            
            let fetchedTool: Tool | null = null;
            if (docSnap.exists) {
                const data = docSnap.data();
                const parsed = ToolSchema.safeParse({ 
                    id: docSnap.id, 
                    slug: docSnap.id, 
                    ...data, 
                    createdAt: parseCreatedAt(data?.createdAt)
                });
                if (parsed.success) {
                    fetchedTool = parsed.data;
                }
            }
            
            const initialMatch = processedInitial.find(t => t.slug === resolvedSlug || t.slug === options.slug);
            
            if (!fetchedTool) {
                if (initialMatch) return [{ ...initialMatch, status: 'Active' }];
                return [];
            }
            
            // If tool exists in Firestore but status is Disabled, auto-heal built-in initial tools so core tools never 404
            if (fetchedTool.status === 'Disabled' && initialMatch) {
                return [{ ...fetchedTool, status: 'Active' }];
            }
            
            return [fetchedTool];
        }
        
        let query: Query = adminDb.collection(TOOLS_COLLECTION);
        if (options.category && options.category !== 'all') {
            query = query.where('category', '==', options.category);
        }
        
        const snapshot = await query.get();
        
        if (snapshot.empty) {
            console.log("Firestore tools collection is empty. Seeding and using master list.");
            seedInitialTools(adminDb, processedInitial);
            return processList(processedInitial, options);
        }

        const tools: Tool[] = [];
        const existingSlugs = new Set<string>();

        snapshot.docs.forEach(doc => {
            if (DEPRECATED_SLUGS.has(doc.id)) {
                adminDb.collection(TOOLS_COLLECTION).doc(doc.id).delete().catch(() => {});
                return;
            }
            const data = doc.data();
            const tool = ToolSchema.safeParse({ 
                id: doc.id, 
                slug: doc.id, 
                ...data, 
                createdAt: parseCreatedAt(data?.createdAt)
            });
            if (tool.success) {
                tools.push(tool.data);
                existingSlugs.add(tool.data.slug);
            }
        });

        // Merge any initial tools (like ai-image-generator) if missing in Firestore query result
        processedInitial.forEach(initialTool => {
            if (!existingSlugs.has(initialTool.slug)) {
                if (!options.category || options.category === 'all' || initialTool.category === options.category) {
                    tools.push(initialTool);
                    existingSlugs.add(initialTool.slug);
                }
            }
        });

        // If the database has fewer tools than our master list, seed the missing ones asynchronously
        if (existingSlugs.size < processedInitial.length) {
            console.log("Database out of sync. Seeding missing tools.");
            seedInitialTools(adminDb, processedInitial);
        }

        return processList(tools, options);

    } catch(e: any) {
        console.error("Error in getTools fetching from DB:", e.message);
        // On any error, ALWAYS fallback to the initial list so the user sees something.
        return processList(processedInitial, options);
    }
}

/**
 * Adds or updates a tool in Firestore.
 */
export async function upsertTool(toolData: Partial<Tool>): Promise<{ success: boolean; message: string; toolId?: string }> {
  try {
    const adminDb = getAdminDb();
    const { id, ...data } = toolData;
    
    let docId = id;

    if (data.name && !id) {
      data.slug = generateSlug(data.name);
      docId = data.slug;
    }

    if (!docId) throw new Error("Document ID required.");
    
    const validatedData = UpsertToolInputSchema.parse(data);
    const toolRef = adminDb.collection(TOOLS_COLLECTION).doc(docId);
    
    if (id) {
      await toolRef.set({ ...validatedData }, { merge: true });
    } else {
      await toolRef.set({ ...validatedData, slug: docId, createdAt: FieldValue.serverTimestamp() });
    }
    
    revalidatePath('/tools');
    return { success: true, message: 'Tool saved successfully.', toolId: docId };
  } catch (error: any) {
    console.error("Error upserting tool:", error);
    return { success: false, message: error.message || 'An unknown error occurred.' };
  }
}

/**
 * Deletes a tool from Firestore.
 */
export async function deleteTool(toolId: string): Promise<{ success: boolean; message: string }> {
    const adminDb = getAdminDb();
    if (!toolId) return { success: false, message: 'Tool ID required.' };
    try {
        const toolRef = adminDb.collection(TOOLS_COLLECTION).doc(toolId);
        await toolRef.delete();
        revalidatePath('/tools');
        return { success: true, message: 'Tool deleted successfully.' };
    } catch (error: any) {
        console.error(`Error deleting tool ${toolId}:`, error);
        return { success: false, message: error.message || 'An unknown error occurred.' };
    }
}

/**
 * AI logic for generating tool descriptions.
 */
export async function generateToolDescription(input: { toolName: string }): Promise<{ description: string }> {
    return { description: `An advanced tool for ${input.toolName} designed to increase efficiency.` };
}

/**
 * Fetches the favorite tools for a specific user.
 */
export async function getFavoriteTools(userId: string): Promise<Tool[]> {
  try {
    const adminDb = getAdminDb();
    const userDocRef = adminDb.collection('users').doc(userId);
    const userDocSnap = await userDocRef.get();

    if (!userDocSnap.exists) return [];

    const userData = userDocSnap.data();
    const favoriteSlugs: string[] = userData?.favorites || [];

    if (favoriteSlugs.length === 0) return [];

    const allTools = await getTools({});
    return allTools.filter(tool => favoriteSlugs.includes(tool.slug));
  } catch (error) {
    console.error(`Error fetching favorite tools:`, error);
    return [];
  }
}

export async function requestNewTool(input: any): Promise<{ success: boolean; message: string }> {
    try {
        const adminDb = getAdminDb();
        await adminDb.collection(TOOL_REQUESTS_COLLECTION).add({
            ...input,
            status: 'pending',
            requestedAt: FieldValue.serverTimestamp(),
        });
        return { success: true, message: "Request submitted successfully!" };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function getToolRequests(): Promise<ToolRequest[]> {
    try {
        const adminDb = getAdminDb();
        const snapshot = await adminDb.collection(TOOL_REQUESTS_COLLECTION).orderBy('requestedAt', 'desc').get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                requestedAt: (data.requestedAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
            } as ToolRequest;
        });
    } catch (error) {
        return [];
    }
}

export async function updateToolRequestStatus(requestId: string, status: 'approved' | 'rejected'): Promise<{ success: boolean, message: string }> {
    try {
        const adminDb = getAdminDb();
        const requestRef = adminDb.collection(TOOL_REQUESTS_COLLECTION).doc(requestId);
        await requestRef.update({ status });
        return { success: true, message: 'Request updated.' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}

export async function toggleFavoriteTool(userId: string, toolSlug: string): Promise<{ success: boolean, message: string }> {
  const adminDb = getAdminDb();
  if (!userId || !toolSlug) return { success: false, message: "Missing data." };
  try {
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();
    if (!userDoc.exists) return { success: false, message: "User not found." };

    const userData = userDoc.data();
    const currentFavorites: string[] = userData?.favorites || [];

    if (currentFavorites.includes(toolSlug)) {
      await userRef.update({ favorites: FieldValue.arrayRemove(toolSlug) });
      return { success: true, message: "Removed from favorites." };
    } else {
      await userRef.set({ favorites: FieldValue.arrayUnion(toolSlug) }, { merge: true });
      return { success: true, message: "Added to favorites." };
    }
  } catch (error: any) {
    return { success: false, message: "Could not update favorites." };
  }
}
