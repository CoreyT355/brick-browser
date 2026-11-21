import Foundation

/// Groups items by calendar day, newest day first, with Today/Yesterday titles.
func dayGroups<T>(_ items: [T], date: (T) -> Date, now: Date, calendar: Calendar) -> [(title: String, items: [T])] {
    let sorted = items.enumerated().sorted {
        let (a, b) = (date($0.element), date($1.element))
        return a == b ? $0.offset < $1.offset : a > b
    }.map(\.element)
    let formatter = DateFormatter()
    formatter.calendar = calendar
    formatter.locale = calendar.locale ?? Locale.current
    formatter.timeZone = calendar.timeZone
    formatter.setLocalizedDateFormatFromTemplate("EEEEdMMMM")

    var groups: [(title: String, items: [T])] = []
    var lastDay: Date?
    for item in sorted {
        let d = date(item)
        let day = calendar.startOfDay(for: d)
        let title: String
        if calendar.isDate(d, inSameDayAs: now) { title = "Today" }
        else if let y = calendar.date(byAdding: .day, value: -1, to: now), calendar.isDate(d, inSameDayAs: y) { title = "Yesterday" }
        else { title = formatter.string(from: d) }
        if lastDay == day { groups[groups.count - 1].items.append(item) }
        else { groups.append((title, [item])); lastDay = day }
    }
    return groups
}
