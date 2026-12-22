import os,json
json.dump({d:len(os.listdir('foot/'+d)) for d in os.listdir('foot') if os.path.isdir('foot/'+d)},open('foot/count.json','w'))
