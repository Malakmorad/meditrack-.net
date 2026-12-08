using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Tracking
{
    public int TrackId { get; set; }

    public int BookingId { get; set; }

    public decimal? Latitude { get; set; }

    public decimal? Longitude { get; set; }

    public DateTime? TimeStamp { get; set; }
}
