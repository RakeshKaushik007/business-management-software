import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin, Camera, Loader2, Clock, CheckCircle2 } from "lucide-react";
import { useCheckIn, useCheckOut, useTodayAttendance } from "@/hooks/useAttendance";
import { format } from "date-fns";

interface AttendanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string;
  employeeName: string;
}

export function AttendanceDialog({ open, onOpenChange, employeeId, employeeName }: AttendanceDialogProps) {
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { data: todayAttendance, isLoading: isLoadingAttendance } = useTodayAttendance(employeeId);
  const checkIn = useCheckIn();
  const checkOut = useCheckOut();

  const hasCheckedIn = !!todayAttendance;
  const hasCheckedOut = !!todayAttendance?.check_out;

  useEffect(() => {
    if (open) {
      getLocation();
    }
    return () => {
      stopCamera();
    };
  }, [open]);

  const getLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Reverse geocoding (simplified - in production use a proper service)
      const address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      
      setLocation({ lat: latitude, lng: longitude, address });
    } catch (error) {
      console.error("Error getting location:", error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const startCamera = async () => {
    try {
      setIsCapturing(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setCapturedPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleCheckIn = async () => {
    await checkIn.mutateAsync({
      employeeId,
      location: location || undefined,
      photoUrl: capturedPhoto || undefined,
    });
    onOpenChange(false);
  };

  const handleCheckOut = async () => {
    if (todayAttendance) {
      await checkOut.mutateAsync({
        attendanceId: todayAttendance.id,
        location: location || undefined,
        photoUrl: capturedPhoto || undefined,
      });
      onOpenChange(false);
    }
  };

  const isLoading = checkIn.isPending || checkOut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Attendance - {employeeName}</DialogTitle>
        </DialogHeader>

        {isLoadingAttendance ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Status */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50">
              {hasCheckedIn ? (
                <>
                  <CheckCircle2 className="h-8 w-8 text-success" />
                  <div>
                    <p className="font-medium text-foreground">Checked In</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(todayAttendance.check_in), "h:mm a")}
                    </p>
                  </div>
                  {hasCheckedOut && (
                    <div className="ml-auto text-right">
                      <p className="text-sm text-muted-foreground">Checked Out</p>
                      <p className="font-medium text-foreground">
                        {format(new Date(todayAttendance.check_out!), "h:mm a")}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <Clock className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Not Checked In</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(), "EEEE, MMMM d, yyyy")}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <MapPin className="h-4 w-4" />
                Location
              </div>
              {isLoadingLocation ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Getting location...
                </div>
              ) : location ? (
                <p className="text-sm text-muted-foreground">{location.address}</p>
              ) : (
                <Button variant="outline" size="sm" onClick={getLocation}>
                  Enable Location
                </Button>
              )}
            </div>

            {/* Camera */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Camera className="h-4 w-4" />
                Photo Verification
              </div>
              
              {capturedPhoto ? (
                <div className="relative">
                  <img
                    src={capturedPhoto}
                    alt="Captured"
                    className="w-full rounded-lg"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute bottom-2 right-2"
                    onClick={() => {
                      setCapturedPhoto(null);
                      startCamera();
                    }}
                  >
                    Retake
                  </Button>
                </div>
              ) : isCapturing ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full rounded-lg"
                  />
                  <Button
                    className="absolute bottom-2 left-1/2 -translate-x-1/2"
                    onClick={capturePhoto}
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Capture
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={startCamera}>
                  <Camera className="mr-2 h-4 w-4" />
                  Take Photo
                </Button>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {!hasCheckedIn ? (
            <Button onClick={handleCheckIn} disabled={isLoading || !location}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Check In
            </Button>
          ) : !hasCheckedOut ? (
            <Button onClick={handleCheckOut} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Check Out
            </Button>
          ) : (
            <Button disabled>Already Checked Out</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
