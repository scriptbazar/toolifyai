'use server';
/**
 * @fileOverview A flow for fetching live data from YouTube using public APIs and oEmbed HTML fallback.
 */
import { z } from 'zod';
import { getSettings } from '@/ai/flows/settings-management';

const GetChannelDetailsInputSchema = z.object({
    channelId: z.string().min(1, 'Channel ID or handle is required.'),
});

interface YouTubeApiResponse {
    items?: {
        id?: {
            channelId?: string;
        };
        snippet?: {
            title?: string;
            thumbnails?: {
                high?: {
                    url?: string;
                };
            };
            customUrl?: string;
        };
        brandingSettings?: {
            image?: {
                bannerExternalUrl?: string;
            };
        };
    }[];
    error?: any;
}

export async function getChannelDetails(input: z.infer<typeof GetChannelDetailsInputSchema>): Promise<{
    title?: string;
    logoUrl?: string;
    bannerUrl?: string;
    error?: string;
}> {
    const { channelId } = GetChannelDetailsInputSchema.parse(input);
    
    // Try YouTube API key first if configured
    try {
        const settings = await getSettings();
        const apiKey = settings.general?.apiKeys?.youtubeApiKey;

        if (apiKey) {
            let finalChannelId = channelId;
            if (!channelId.startsWith('UC')) {
                const handle = channelId.startsWith('@') ? channelId.substring(1) : channelId;
                const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(handle)}&type=channel&key=${apiKey}`;
                const searchResponse = await fetch(searchUrl);
                const searchData: YouTubeApiResponse = await searchResponse.json();
                const foundChannel = searchData.items?.[0];
                if (foundChannel && foundChannel.id?.channelId) {
                    finalChannelId = foundChannel.id.channelId;
                }
            }

            const detailsUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,brandingSettings&id=${finalChannelId}&key=${apiKey}`;
            const response = await fetch(detailsUrl);
            const data: YouTubeApiResponse = await response.json();
            
            if (data.items && data.items.length > 0) {
                const channel = data.items[0];
                const rawBanner = channel.brandingSettings?.image?.bannerExternalUrl;
                return {
                    title: channel.snippet?.title,
                    logoUrl: channel.snippet?.thumbnails?.high?.url,
                    bannerUrl: rawBanner ? `${rawBanner}=w2560` : undefined,
                };
            }
        }
    } catch (e) {
        console.warn("YouTube API key fetch failed, attempting public web fallback:", e);
    }

    // Public Fallback Extraction (Works without YouTube API Key)
    try {
        const targetHandle = channelId.startsWith('@') ? channelId : `@${channelId.replace(/^https?:\/\/(www\.)?youtube\.com\//, '').replace(/^channel\//, '').replace(/^c\//, '').replace(/^user\//, '')}`;
        const channelPageUrl = targetHandle.startsWith('@') ? `https://www.youtube.com/${targetHandle}` : `https://www.youtube.com/channel/${channelId}`;
        
        const pageRes = await fetch(channelPageUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            next: { revalidate: 3600 }
        });

        if (pageRes.ok) {
            const html = await pageRes.text();
            
            // Extract Title from og:title or title tag
            const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i) || html.match(/<title>([^<]+)<\/title>/i);
            let title = titleMatch ? titleMatch[1].replace(/ - YouTube$/, '').trim() : targetHandle;

            // Extract Logo Avatar (URLs containing =s or avatar thumbnails)
            const logoMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i) || html.match(/"avatar":\s*\{\s*"thumbnails":\s*\[\s*\{\s*"url":\s*"([^"]+)"/i);
            let logoUrl = logoMatch ? (logoMatch[1] || logoMatch[2]) : undefined;
            if (logoUrl) logoUrl = logoUrl.replace(/=s\d+-[^"]+/, '=s800-c-k-c0x00ffffff-no-rj');

            // Extract Real High-Res Banner (yt3.googleusercontent.com with =w width patterns or imageBannerRenderer)
            let bannerUrl: string | undefined = undefined;
            const bannerMatches = html.match(/https:\/\/yt3\.googleusercontent\.com\/[a-zA-Z0-9_-]+=(?:w\d+-[^"\s\\]+)/g);
            
            if (bannerMatches && bannerMatches.length > 0) {
                // Find highest resolution banner URL
                const hdBanner = bannerMatches.find(u => u.includes('=w2560') || u.includes('=w2120') || u.includes('=w1707') || u.includes('=w1060')) || bannerMatches[0];
                bannerUrl = hdBanner.replace(/=w\d+-[^"]+/, '=w2560-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj');
            } else {
                // Regex fallback for banner renderer
                const bannerRegex = /"imageBannerRenderer":\s*\{\s*"image":\s*\{\s*"thumbnails":\s*\[\s*\{\s*"url":\s*"([^"]+)"/i;
                const match = html.match(bannerRegex);
                if (match && match[1]) {
                    bannerUrl = match[1].replace(/=w\d+-[^"]+/, '=w2560-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj');
                }
            }

            if (title || logoUrl || bannerUrl) {
                return {
                    title: title || 'YouTube Channel',
                    logoUrl: logoUrl,
                    bannerUrl: bannerUrl,
                };
            }
        }
    } catch (fallbackError: any) {
        console.error("YouTube public fallback error:", fallbackError);
    }

    return {
        error: "Unable to extract channel details. Please verify the channel handle or URL."
    };
}


const GetVideoDetailsInputSchema = z.object({
    videoId: z.string().min(1, 'Video ID is required.'),
});

function decodeHtmlEntities(str: string): string {
    return str
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\u0026/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

export async function getVideoDetails(input: z.infer<typeof GetVideoDetailsInputSchema>): Promise<{
    title?: string;
    description?: string;
    regionRestriction?: { allowed?: string[]; blocked?: string[] };
    error?: string;
}> {
    const { videoId } = GetVideoDetailsInputSchema.parse(input);
    
    // Try YouTube API key first if configured
    try {
        const settings = await getSettings();
        const apiKey = settings.general?.apiKeys?.youtubeApiKey;

        if (apiKey) {
            const url = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=snippet,contentDetails`;
            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                if (data.items && data.items.length > 0) {
                    const item = data.items[0];
                    return {
                        title: decodeHtmlEntities(item.snippet?.title || ''),
                        description: decodeHtmlEntities(item.snippet?.description || ''),
                        regionRestriction: item.contentDetails?.regionRestriction,
                    };
                }
            }
        }
    } catch (e) {
        console.warn("YouTube API key video fetch failed, using public fallback:", e);
    }

    // Public Fallback Service using YouTube HTML Page Parsing for FULL untruncated description
    try {
        const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const watchRes = await fetch(watchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            next: { revalidate: 3600 }
        });

        let title = '';
        let description = '';

        if (watchRes.ok) {
            const html = await watchRes.text();
            
            // Extract FULL untruncated description from shortDescription JSON property first
            const shortDescMatch = html.match(/"shortDescription":\s*"((?:[^"\\]|\\.)*)"/);
            if (shortDescMatch && shortDescMatch[1]) {
                description = decodeHtmlEntities(shortDescMatch[1]);
            } else {
                // Fallback to meta tag if JSON parsing fails
                const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || 
                                  html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);
                if (descMatch && descMatch[1]) {
                    description = decodeHtmlEntities(descMatch[1]);
                }
            }

            // Extract Title from og:title or title tag
            const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i) || html.match(/<title>([^<]+)<\/title>/i);
            if (titleMatch) {
                title = decodeHtmlEntities(titleMatch[1].replace(/ - YouTube$/, '').trim());
            }
        }

        // Fallback title from oEmbed if not found
        if (!title) {
            const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
            const oembedRes = await fetch(oembedUrl, { next: { revalidate: 3600 } });
            if (oembedRes.ok) {
                const oembedData = await oembedRes.json();
                title = decodeHtmlEntities(oembedData.title || '');
            }
        }

        if (title || description) {
            return {
                title: title || 'YouTube Video',
                description: description || `Extracted description for video ID: ${videoId}`,
            };
        }
    } catch (fallbackError: any) {
        console.error("YouTube video fallback error:", fallbackError);
    }

    return { error: 'Could not fetch video details. Please check the video URL.' };
}
