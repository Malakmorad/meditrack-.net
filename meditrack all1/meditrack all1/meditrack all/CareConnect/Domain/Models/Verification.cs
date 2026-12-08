using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Verification
{
    public int VerificationId { get; set; }

    public int ProviderId { get; set; }

    public string? NationalId { get; set; }

    public string? CertificateFiles { get; set; }

    public string? FaceRecognitionToken { get; set; }

    public string? VerificationStatus { get; set; }

    public DateTime? VerifiedAt { get; set; }

    public virtual ServiceProvider Provider { get; set; } = null!;
}
