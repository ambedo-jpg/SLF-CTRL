// Dữ liệu ôn TOEIC: từ vựng theo chủ đề, ngữ pháp Part 5, mẹo theo Part
// Từ vựng: [word, nghĩa, ví dụ]
window.A.TOEIC = {
  topics: [
    { id: 'office', title: 'Văn phòng & nhân sự', words: [
      ['candidate', 'ứng viên', 'The candidate has five years of experience.'], ['résumé', 'sơ yếu lý lịch', 'Please submit your résumé by Friday.'],
      ['recruit', 'tuyển dụng', 'We plan to recruit ten new staff.'], ['colleague', 'đồng nghiệp', 'My colleague will cover the meeting.'],
      ['supervisor', 'người giám sát', 'Report the issue to your supervisor.'], ['promote', 'thăng chức / quảng bá', 'She was promoted to manager.'],
      ['resign', 'từ chức', 'He resigned last month.'], ['eligible', 'đủ điều kiện', 'Employees are eligible for a bonus.'],
      ['deadline', 'hạn chót', 'The deadline has been extended.'], ['attend', 'tham dự', 'All staff must attend the training.'],
      ['agenda', 'chương trình họp', 'Please review the agenda beforehand.'], ['postpone', 'hoãn lại', 'The meeting was postponed until Monday.']
    ] },
    { id: 'biz', title: 'Kinh doanh & hợp đồng', words: [
      ['contract', 'hợp đồng', 'Both parties signed the contract.'], ['negotiate', 'đàm phán', 'They negotiated a better price.'],
      ['revenue', 'doanh thu', 'Revenue increased by 12 percent.'], ['budget', 'ngân sách', 'The project is over budget.'],
      ['invoice', 'hóa đơn', 'Send the invoice to accounting.'], ['reimburse', 'hoàn tiền', 'The company will reimburse travel costs.'],
      ['merger', 'sáp nhập', 'The merger was announced yesterday.'], ['competitor', 'đối thủ', 'Our competitor lowered its prices.'],
      ['profit', 'lợi nhuận', 'Profit fell in the third quarter.'], ['regarding', 'liên quan đến', 'I am writing regarding your order.'],
      ['subsidiary', 'công ty con', 'It is a subsidiary of a larger firm.'], ['launch', 'ra mắt', 'We will launch the product in May.']
    ] },
    { id: 'travel', title: 'Du lịch & sự kiện', words: [
      ['itinerary', 'lịch trình', 'The itinerary includes two city tours.'], ['reservation', 'đặt chỗ', 'I made a reservation for four.'],
      ['depart', 'khởi hành', 'The train departs at 9 a.m.'], ['delay', 'sự chậm trễ', 'Flights were delayed due to fog.'],
      ['baggage', 'hành lý', 'Baggage claim is on the first floor.'], ['accommodation', 'chỗ ở', 'Accommodation is included in the price.'],
      ['destination', 'điểm đến', 'Our final destination is Seoul.'], ['board', 'lên (tàu/máy bay)', 'Passengers may now board.'],
      ['refund', 'hoàn tiền', 'You can request a full refund.'], ['venue', 'địa điểm tổ chức', 'The venue holds 300 people.'],
      ['register', 'đăng ký', 'Register online to save time.'], ['complimentary', 'miễn phí (tặng kèm)', 'Complimentary breakfast is served.']
    ] },
    { id: 'ops', title: 'Sản xuất, kho & dịch vụ', words: [
      ['inventory', 'hàng tồn kho', 'We check inventory every week.'], ['shipment', 'lô hàng', 'The shipment arrived late.'],
      ['warranty', 'bảo hành', 'The product has a two-year warranty.'], ['defective', 'bị lỗi', 'Return any defective items.'],
      ['maintenance', 'bảo trì', 'Maintenance is scheduled for Sunday.'], ['install', 'cài đặt / lắp đặt', 'A technician will install the equipment.'],
      ['supplier', 'nhà cung cấp', 'We changed our supplier.'], ['quality control', 'kiểm soát chất lượng', 'Quality control found the error.'],
      ['replace', 'thay thế', 'Please replace the old filter.'], ['assemble', 'lắp ráp', 'Assemble the parts as shown.'],
      ['efficient', 'hiệu quả', 'The new system is more efficient.'], ['facility', 'cơ sở vật chất', 'The facility is open to the public.']
    ] },
    { id: 'fin', title: 'Tài chính & ngân hàng', words: [
      ['deposit', 'tiền gửi / đặt cọc', 'A deposit is required.'], ['withdraw', 'rút tiền', 'You can withdraw cash at any branch.'],
      ['interest', 'lãi suất', 'The interest rate has risen.'], ['loan', 'khoản vay', 'He applied for a loan.'],
      ['expense', 'chi phí', 'Business expenses must be documented.'], ['audit', 'kiểm toán', 'An audit is scheduled for March.'],
      ['fiscal', 'thuộc tài chính', 'The fiscal year ends in June.'], ['asset', 'tài sản', 'The company sold several assets.'],
      ['tax', 'thuế', 'Prices include tax.'], ['payroll', 'bảng lương', 'Payroll is processed on the 25th.'],
      ['estimate', 'ước tính', 'The estimate is $2,000.'], ['outstanding', 'chưa thanh toán / xuất sắc', 'There is an outstanding balance.']
    ] }
  ],
  // Part 5: [câu có ___, [A,B,C,D], index đúng, giải thích]
  part5: [
    ['The manager asked all employees to submit their reports ___ Friday.', ['by', 'at', 'on', 'since'], 0, 'by + mốc thời gian = chậm nhất vào lúc đó (deadline).'],
    ['Ms. Kim is ___ for the new marketing campaign.', ['responsible', 'responsibly', 'responsibility', 'respond'], 0, 'be + adj: responsible for = chịu trách nhiệm về.'],
    ['The conference was ___ due to bad weather.', ['postponed', 'postponing', 'postpone', 'postpones'], 0, 'Bị động: be + V3.'],
    ['Please ___ the attached document before the meeting.', ['review', 'reviewed', 'reviewing', 'reviews'], 0, 'Câu mệnh lệnh dùng động từ nguyên mẫu.'],
    ['Our sales have increased ___ over the past year.', ['significantly', 'significant', 'signify', 'significance'], 0, 'Cần trạng từ bổ nghĩa cho động từ increase.'],
    ['Mr. Lee ___ at this company for ten years.', ['has worked', 'work', 'is working', 'will work'], 0, 'for + khoảng thời gian → hiện tại hoàn thành.'],
    ['___ the heavy rain, the event went ahead as planned.', ['Despite', 'Although', 'Because', 'However'], 0, 'Despite + cụm danh từ; Although + mệnh đề.'],
    ['The new software is ___ than the old version.', ['more efficient', 'most efficient', 'efficient', 'efficiently'], 0, 'So sánh hơn với than.'],
    ['All applicants must ___ a valid ID.', ['present', 'presenting', 'presented', 'presentation'], 0, 'must + V nguyên mẫu.'],
    ['The report was written ___ the finance team.', ['by', 'with', 'to', 'of'], 0, 'Bị động chỉ tác nhân: by.'],
    ['If the shipment ___ on time, we will refund you.', ['does not arrive', 'will not arrive', 'not arriving', 'did not arrive'], 0, 'Câu điều kiện loại 1: if + hiện tại đơn.'],
    ['Employees ___ wish to take leave should notify HR.', ['who', 'whom', 'whose', 'which'], 0, 'who thay cho người, làm chủ ngữ của wish.'],
    ['The company is looking for someone with strong ___ skills.', ['communication', 'communicate', 'communicative', 'communicatively'], 0, 'Danh từ ghép: communication skills.'],
    ['We regret to ___ you that the flight is cancelled.', ['inform', 'informs', 'informing', 'information'], 0, 'regret to inform = rất tiếc phải thông báo.'],
    ['Neither the manager ___ the staff was aware of the change.', ['nor', 'or', 'and', 'but'], 0, 'neither … nor.'],
    ['The office will be closed ___ Monday for maintenance.', ['on', 'in', 'at', 'to'], 0, 'on + thứ/ngày.'],
    ['She is the ___ qualified candidate of all.', ['most', 'more', 'much', 'very'], 0, 'So sánh nhất: the most + adj dài.'],
    ['___ you need further assistance, please contact us.', ['Should', 'Must', 'Would', 'Might'], 0, 'Đảo ngữ điều kiện: Should you need = If you should need.'],
    ['The client was satisfied ___ the quality of the service.', ['with', 'by', 'for', 'at'], 0, 'satisfied with.'],
    ['Payment must be made ___ thirty days of receiving the invoice.', ['within', 'during', 'while', 'among'], 0, 'within + khoảng thời gian = trong vòng.']
  ],
  tips: [
    ['Part 1 (Tranh)', 'Nghe động từ chính trong ảnh. Cẩn thận bẫy: từ đồng âm, mô tả đồ vật không có trong ảnh.'],
    ['Part 2 (Hỏi–đáp)', 'Nghe kỹ từ để hỏi đầu câu (Who/When/Where/Why/How). Loại đáp án lặp từ giống hệt trong câu hỏi.'],
    ['Part 3–4 (Hội thoại, bài nói)', 'Đọc trước câu hỏi & đáp án trong 3 giây. Câu hỏi theo thứ tự thông tin trong bài nghe.'],
    ['Part 5 (Điền từ)', 'Xác định loại từ trước (danh/động/tính/trạng), rồi mới xét nghĩa. Mỗi câu ≤ 20 giây.'],
    ['Part 6 (Điền đoạn)', 'Câu điền cả câu cần đọc câu trước và sau. Chú ý từ nối (However, Therefore…).'],
    ['Part 7 (Đọc hiểu)', 'Đọc câu hỏi trước, tìm từ khóa (scan). Đáp án gần như luôn là paraphrase, không lặp nguyên văn.'],
    ['Quản lý thời gian', 'Listening 45 phút cố định. Reading 75 phút: Part 5–6 ≤ 20 phút, để dành ≥ 55 phút cho Part 7.'],
    ['Thang điểm', 'Tối đa 990 (L 495 + R 495). 450 ≈ tốt nghiệp nhiều trường, 600–650 ≈ nhiều công ty, 785+ ≈ cao cấp.']
  ]
};
