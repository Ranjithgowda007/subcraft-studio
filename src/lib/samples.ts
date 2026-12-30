import type { TimecodeFormat } from 'subcraft';

export interface SampleProject {
  id: string;
  fileName: string;
  format: TimecodeFormat;
  locale: 'en' | 'kn';
  rawText: string;
}

/**
 * Built-in demo track showcasing real-world QA defects (overlap, long duration,
 * short flash cue, excessive CPL) alongside Kannada text where `subcraft`'s
 * `Intl.Segmenter` prevents false CPS/CPL warnings.
 */
export const SAMPLE_EN_KN_SRT: SampleProject = {
  id: 'sample-en-kn',
  fileName: 'subcraft_demo_en_kn.srt',
  format: 'srt',
  locale: 'kn',
  rawText: `1
00:00:01,000 --> 00:00:04,000
<i>Welcome to Subcraft Studio!</i>
Grapheme-safe subtitle QA.

2
00:00:03,750 --> 00:00:06,500
This cue overlaps the previous cue by 250 milliseconds.

3
00:00:07,000 --> 00:00:07,500
Too fast!

4
00:00:08,000 --> 00:00:16,500
This single line lingers for 8.5 seconds and exceeds normal subtitle reading thresholds.

5
00:00:17,000 --> 00:00:20,000
ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸ್ವಾಗತ

6
00:00:20,500 --> 00:00:24,000
ಬೆಂಗಳೂರು ತಂತ್ರಜ್ಞಾನ ಸಮಾವೇಶ

7
00:00:24,500 --> 00:00:27,500
ಕನ್ನಡ ಉಪಶೀರ್ಷಿಕೆಗಳ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷೆ`,
};
