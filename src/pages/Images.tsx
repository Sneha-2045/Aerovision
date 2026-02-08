import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDroneSimulation } from '@/hooks/useDroneSimulation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Image as ImageIcon,
  Download,
  Maximize2,
  MapPin,
  Clock,
  Gauge
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Thapar University images with metadata
// Add your images to: public/images/thapar-university/
// Name them: image1.jpg, image2.jpg, etc. (or .png, .webp)
// Then reference them as: '/images/thapar-university/image1.jpg'
const demoImages = [
  {
    id: '1',
    url: '/images/thapar-university/image1.jpg', // Replace with your image filename
    timestamp: Date.now() - 300000,
    location: { lat: 30.3398, lng: 76.3869 },
    altitude: 120,
    objects: ['Building', 'Campus', 'Tree', 'Lawn', 'Water Feature'],
    description: 'Main Campus Building - Thapar University',
  },
  {
    id: '2',
    url: '/images/thapar-university/image2.jpg', // Replace with your image filename
    timestamp: Date.now() - 600000,
    location: { lat: 30.3400, lng: 76.3870 },
    altitude: 95,
    objects: ['Building', 'Road', 'Vehicle', 'Parking', 'Academic Block'],
    description: 'Academic Block - Thapar University',
  },
  {
    id: '3',
    url: '/images/thapar-university/image3.jpg', // Replace with your image filename
    timestamp: Date.now() - 900000,
    location: { lat: 30.3395, lng: 76.3865 },
    altitude: 150,
    objects: ['Person', 'Building', 'Campus', 'Pathway', 'Residential'],
    description: 'Student Area - Thapar University',
  },
  {
    id: '4',
    url: '/images/thapar-university/image4.jpg', // Replace with your image filename
    timestamp: Date.now() - 1200000,
    location: { lat: 30.3402, lng: 76.3872 },
    altitude: 110,
    objects: ['Vehicle', 'Road', 'Building', 'Entrance', 'Gate'],
    description: 'Campus Entrance - Thapar University',
  },
  {
    id: '5',
    url: '/images/thapar-university/image5.jpg', // Replace with your image filename
    timestamp: Date.now() - 1500000,
    location: { lat: 30.3396, lng: 76.3867 },
    altitude: 135,
    objects: ['Building', 'Tree', 'Person', 'Library', 'Books'],
    description: 'Library Building - Thapar University',
  },
  {
    id: '6',
    url: '/images/thapar-university/image6.jpg', // Replace with your image filename
    timestamp: Date.now() - 1800000,
    location: { lat: 30.3401, lng: 76.3868 },
    altitude: 105,
    objects: ['Road', 'Vehicle', 'Building', 'Hostel', 'Residential'],
    description: 'Hostel Complex - Thapar University',
  },
  {
    id: '7',
    url: '/images/thapar-university/image7.jpg', // Replace with your image filename
    timestamp: Date.now() - 2100000,
    location: { lat: 30.3399, lng: 76.3871 },
    altitude: 125,
    objects: ['Person', 'Building', 'Campus', 'Sports Field', 'Running Track'],
    description: 'Sports Complex - Thapar University',
  },
  {
    id: '8',
    url: '/images/thapar-university/image8.jpg', // Replace with your image filename
    timestamp: Date.now() - 2400000,
    location: { lat: 30.3403, lng: 76.3866 },
    altitude: 140,
    objects: ['Vehicle', 'Road', 'Building', 'Administrative', 'Office'],
    description: 'Administrative Block - Thapar University',
  },
  {
    id: '9',
    url: '/images/thapar-university/image9.jpg', // Replace with your image filename
    timestamp: Date.now() - 2700000,
    location: { lat: 30.3397, lng: 76.3869 },
    altitude: 115,
    objects: ['Building', 'Tree', 'Campus', 'Engineering', 'Lab'],
    description: 'Engineering Block - Thapar University',
  },
  {
    id: '10',
    url: '/images/thapar-university/image10.jpg', // Replace with your image filename
    timestamp: Date.now() - 3000000,
    location: { lat: 30.3404, lng: 76.3873 },
    altitude: 130,
    objects: ['Person', 'Building', 'Vehicle', 'Cafeteria', 'Food'],
    description: 'Cafeteria Area - Thapar University',
  },
];

export default function Images() {
  const { selectedDrone } = useDroneSimulation();
  const [selectedImage, setSelectedImage] = useState(demoImages[0]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <div className="h-screen w-full flex flex-col bg-background overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
                Captured Images
              </h1>
              <p className="text-muted-foreground mt-2">
                Images captured by {selectedDrone.name} camera at Thapar University, Patiala
              </p>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              <ImageIcon className="w-4 h-4 mr-2" />
              {demoImages.length} Images
            </Badge>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Image View */}
            <div className="lg:col-span-2">
              <Card className="glass-panel">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Selected Image</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="gap-2"
                      >
                        <Maximize2 className="w-4 h-4" />
                        {isFullscreen ? 'Exit' : 'Fullscreen'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className={cn(
                    "relative bg-black rounded-lg overflow-hidden",
                    isFullscreen ? "fixed inset-4 z-50" : "aspect-video"
                  )}>
                    <img
                      src={selectedImage.url}
                      alt={`Capture ${selectedImage.id}`}
                      className="w-full h-full object-contain"
                    />
                    {isFullscreen && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-4 right-4 bg-black/50 hover:bg-black/70"
                        onClick={() => setIsFullscreen(false)}
                      >
                        Close
                      </Button>
                    )}
                  </div>

                  {/* Image Description */}
                  {selectedImage.description && (
                    <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                      <div className="text-sm font-semibold text-primary mb-1">Location</div>
                      <div className="text-sm text-muted-foreground">{selectedImage.description}</div>
                    </div>
                  )}

                  {/* Image Metadata */}
                  <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground text-xs mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Captured
                      </div>
                      <div className="font-semibold">
                        {new Date(selectedImage.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        Location
                      </div>
                      <div className="font-mono text-xs">
                        {selectedImage.location.lat.toFixed(6)}, {selectedImage.location.lng.toFixed(6)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Thapar University, Patiala</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs mb-1 flex items-center gap-1">
                        <Gauge className="w-3 h-3" />
                        Altitude
                      </div>
                      <div className="font-semibold">{selectedImage.altitude} m</div>
                    </div>
                  </div>

                  {/* Detected Objects */}
                  <div className="mt-4">
                    <div className="text-sm font-semibold mb-2">Detected Objects:</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedImage.objects.map((obj, idx) => (
                        <Badge key={idx} variant="secondary">
                          {obj}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Image Gallery Sidebar */}
            <div>
              <Card className="glass-panel">
                <CardHeader>
                  <CardTitle>Image Gallery</CardTitle>
                  <CardDescription>
                    Click an image to view details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    <AnimatePresence>
                      {demoImages.map((image, index) => (
                        <motion.div
                          key={image.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className={cn(
                            "relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all",
                            selectedImage.id === image.id
                              ? "border-primary ring-2 ring-primary/50"
                              : "border-border hover:border-primary/50"
                          )}
                          onClick={() => setSelectedImage(image)}
                        >
                          <img
                            src={image.url}
                            alt={`Capture ${image.id}`}
                            className="w-full h-32 object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute bottom-0 left-0 right-0 p-2 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="flex items-center justify-between mb-1">
                              <span>{new Date(image.timestamp).toLocaleTimeString()}</span>
                              <span>{image.altitude}m</span>
                            </div>
                            <div className="flex items-center gap-1 flex-wrap">
                              {image.objects.slice(0, 2).map((obj, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs px-1 py-0">
                                  {obj}
                                </Badge>
                              ))}
                              {image.objects.length > 2 && (
                                <Badge variant="secondary" className="text-xs px-1 py-0">
                                  +{image.objects.length - 2}
                                </Badge>
                              )}
                            </div>
                          </div>
                          {selectedImage.id === image.id && (
                            <div className="absolute top-2 left-2">
                              <Badge variant="default" className="text-xs">
                                Selected
                              </Badge>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
