# Weather App

A full-stack weather application where authenticated users look up current conditions and forecasts for geographic locations, save favorite locations, and revisit their search history.

## Language

**User**:
An authenticated person who owns saved **FavoriteLocation** entries, a history of **SearchEntry** records, and display preferences (temperature unit, interface language, and theme).
_Avoid_: Account, member, client

**Location**:
A geographic place uniquely identified by coordinates (latitude and longitude rounded to 2 decimal places) and a resolved display label (city, state/region, country).
_Avoid_: City, place, spot, destination

**FavoriteLocation**:
A **Location** pinned by a **User** for quick access, maintained in a user-defined order where the first entry is the default **Location** shown upon login.
_Avoid_: Bookmark, saved city, starred place

**SearchEntry**:
A record of a **User** explicitly searching for a **Location**, storing the most recent lookup timestamp (re-searching the same **Location** updates its timestamp rather than creating a duplicate; browser geolocation lookups do not create a **SearchEntry**).
_Avoid_: Search log, query history, recent city

**CurrentWeather**:
The current meteorological conditions (temperature, feels-like, humidity, wind, condition summary) for a **Location**.
_Avoid_: Nowcast, live weather, weather status

**Forecast**:
The upcoming multi-day weather projection for a **Location** in 3-hour intervals across the next 5 days.
_Avoid_: Prediction, outlook, schedule
