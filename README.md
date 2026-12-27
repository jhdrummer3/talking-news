# Talking News

Your daily news, weather, weather alerts and flight news, read aloud by a natural
newscaster voice. Made for blind and sighted people alike. For Windows, Linux and Android.

## What it does

- **A daily show.** Press Play and Talking News reads a welcome, your weather and
  weather alerts, your flights and airports, then the news, section by section. Every
  story says where it comes from.
- **News by where you live.** Type your town or zip code once. You get local news,
  state or region news, national news, world news and tech news. Business, science,
  health, sports and entertainment are there too; turn on the ones you want.
- **All news sources.** Google News gathers thousands of newspapers, TV and radio
  stations. You can add BBC News, NPR, Associated Press, Reuters, CNN, Fox News, ABC,
  CBS, NBC, The New York Times, The Washington Post, The Wall Street Journal, USA Today,
  The Guardian, Al Jazeera, CNBC, Bloomberg, Politico, Axios, The Verge, Ars Technica,
  TechCrunch, Wired, Engadget and ESPN, or any other news website by its name and address.
- **Weather and weather alerts.** Today's and tomorrow's weather. Weather alerts come
  from the National Weather Service in the United States and from Meteoalarm in Europe.
  While the app is open it checks every few minutes and reads new alerts aloud.
- **Flight alerts.** Type a flight number, like Delta 1234, to hear where it is and when
  it should land. Follow it to hear when it takes off, when it is about to land, and when
  it has landed. Follow airports to hear about delays and ground stops (United States
  airports, from the FAA).
- **AI voices.** On Linux and Windows the newscaster is Piper, a free, natural-sounding
  AI voice that runs on your own computer. There are 11 English voices, men and women,
  from the United States, England and Scotland. On Android it uses your phone's voices,
  like Google's natural voices.
- **Free, with Claude as an option.** The free show reads the headlines and short
  summaries. In Settings you can turn on Claude, an AI from Anthropic, to write the show
  like a real newscaster, from the same news. It needs your own Claude API key from
  console.anthropic.com and usually costs a few cents a show. Set a monthly limit, and
  turn it off at any time to go back to the free show. The key stays on your device.

## Made to be accessible

- Works with Linda and Orca on Linux, NVDA, JAWS and Narrator on Windows, and TalkBack
  on Android. Every action has a key and a button.
- Sounds tell you what is happening: a rising tune when the show starts, two soft notes
  for a new section, three beeps for a weather alert, an airport chime for flight news.
- Large text, high contrast, voice speed and sound volume are in Settings.

## Keys

- Home: Enter or 1 plays today's show, 2 weather and alerts, 3 flights and airports,
  4 news sources and sections, 5 settings.
- During the show: Space pause and play, N or Right arrow next story, P or Left arrow
  previous story, R read again, O open the story in your web browser, C copy, S stop.
- Anywhere: F1 help, F2 app voice on or off, F3 sounds on or off, Escape back.

## Install

- **Windows:** download `TalkingNews-Setup.exe` from the newest release and run it, or
  unzip `TalkingNews-Windows.zip` and run `TalkingNews.exe`.
- **Android:** download `TalkingNews.apk` from the newest release and open it.
- **Linux:** download `TalkingNews-Linux-Installer.sh` from the newest release and run
  `bash TalkingNews-Linux-Installer.sh`. It works on Arch, Debian, Ubuntu, Fedora and
  NixOS (Sona). It asks for your password only if something the app needs is missing.
  Or unpack `TalkingNews-Linux.tar.gz` and run `talking-news` inside it.
  From the source: `bash scripts/build-linux.sh`.

The newscaster voice is downloaded the first time it reads (about 60 MB, once).

## Where the information comes from

Google News and the news sources' own feeds; Open-Meteo for weather and places
(zippopotam.us for United States zip codes); the National Weather Service and Meteoalarm
for weather alerts; adsbdb and adsb.lol, which are run by volunteers, for flights; the
FAA for airport delays. Flights out of reach of the volunteer trackers, like over the
ocean, may not be found. Talking News has no account and sends nothing about you
anywhere except your place to the weather services and your flight numbers to the
flight trackers.

## For developers

- `www/news.js`: the shared heart: news, weather, alerts, flights and the show.
  Tests: `node tests/test_news.js` (no internet needed).
- `linux/main.js`: the Linux app (GTK 3 with GJS). Test on a hidden screen:
  `bash tests/run-private-display-test.sh` (see the file for the nix-shell line).
- `www/app.js`: the Windows and Android screens. `windows/` builds the Windows app with
  Electron; `mobile/android/` builds the Android app.

Copyright (C) 2026 Carol and Josh (jhdrummer3). GNU Affero General Public License,
version 3 or later. Piper voices are from the Piper project (rhasspy/piper-voices).
