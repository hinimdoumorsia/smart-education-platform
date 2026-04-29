const AcademicInfo = ({ info }) => {
  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h3 className="text-lg font-semibold mb-4">Informations académiques</h3>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">Promotion</span>
          <span className="text-sm font-medium">{info.promotion}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">Filière</span>
          <span className="text-sm font-medium">{info.field}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">Campus</span>
          <span className="text-sm font-medium">{info.campus}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">LinkedIn</span>
          <a 
            href={`https://${info.linkedin}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary hover:underline"
          >
            Profil
          </a>
        </div>
      </div>
    </div>
  );
};

export default AcademicInfo;